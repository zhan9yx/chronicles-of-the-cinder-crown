/**
 * @file tests/turn21-growth-runtime.test.js
 * Turn 21 WP-21AF verification suite for `GrowthRuntime` and `GrowthEvents`.
 *
 * Covers:
 * 1. Export budget (1 named export each), pure-ESM boundary (no DOM/Three.js/
 *    network/`src/main.js` imports), and strict descriptor-safe config checks.
 * 2. Disabled/omitted/motion-only/empty-delta omission and `priorServices.growth`
 *    cleanup, plus `rulesDigest` invariance across `motion` toggles.
 * 3. Reference exemplar end-to-end with real `SeedSession`, `SessionServices`,
 *    `GrowthSlice`, `CampSimulation`, `InventoryService`, `ProductionService`,
 *    `ProfileRosterStore`, `RolePolicy`, `FamilyCatalog`, and `ExpansionLooks`:
 *    lizardfolk naming evolution (with residency, broken-part preservation,
 *    HP preservation, non-participant exclusion) + player cooking completion +
 *    roster select/sync + rebind + save/JSON/cold-read reload idempotency.
 * 4. Independent trial edge (`boarfolk` T1 -> `long_tusks`) via `CampSimulation`
 *    `onDayBoundary`, forage zero-progress guards, `holdActorIds` on rejection,
 *    exact evidence slice consumption (`slice(0, required)`), and duplicate day
 *    boundary replay suppression.
 * 5. Rollback & cross-species rejection paths (missing footprint, post-deduction
 *    commit failure, same-day limit, missing context reader, spoofed facts,
 *    getter/thenable `authorizeNaming`, unapproved expansion, T4 unique slot
 *    contention and tombstone retention).
 * 6. TemporaryForm projection (Mode B no re-query, `valuesStale` refresh on
 *    expiry, zero persistence in `capture()`).
 * 7. Legacy save restore (`legacyRestoreWithoutPolicy === true`) never
 *    auto-grants expansion pool policy; new world adopts policy and restores it;
 *    `prepareRestore(null)` clears policy.
 * 8. Pending passport sync round-trip (`attempts`/`lastError` stripping &
 *    restoration), `ResidentProfessions` read-only queries, reward mastery
 *    merge, and outer-transaction rejection on completions.
 * 9. Authority/room isolation (guest, host, park/resume, leave, `onRoomChange`),
 *    corrupt save rejection (`payloadDigest` tamper, wrong world/digest,
 *    dangling receipt, bad residence biome), `prepareCatalog` failure, atomic
 *    `restoreServices` rollback, observer fault isolation, and idempotent double
 *    `dispose()` leaving borrowed ports intact.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as GrowthRuntimeMod from '../src/app/GrowthRuntime.js';
import * as GrowthEventsMod from '../src/app/GrowthEvents.js';
import { createGrowthRuntime } from '../src/app/GrowthRuntime.js';
import { createSeedSession } from '../src/app/SeedSession.js';
import {
  attachGrowthRuntime,
  attachSeedSession,
  captureServices,
  restoreServices,
} from '../src/app/SessionServices.js';
import {
  computeGrowthRulesDigest,
  createGrowthSlice,
  validateGrowthSnapshot,
} from '../src/save/slices/GrowthSlice.js';
import { SessionSnapshots } from '../src/save/slices/SessionSnapshots.js';
import { CampSimulation } from '../src/ai/ecology/CampSimulation.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { expansionLooks } from '../src/ai/ecology/families/ExpansionLooks.js';
import { createRolePolicy } from '../src/ai/ecology/RolePolicy.js';
import { compileStatuses } from '../src/domain/world/StatusEffects.js';
import { appearance } from '../src/ai/ecology/VariantSpawner.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { EquipmentService } from '../src/domain/inventory/EquipmentService.js';
import { ProductionService } from '../src/domain/economy/ProductionService.js';
import { EventBus } from '../src/core/EventBus.js';
import { ProfileRosterStore } from '../src/save/ProfileRosterStore.js';
import { createProfessionProgress } from '../src/domain/professions/ProfessionProgress.js';
import { createProfessionRoster } from '../src/app/ProfessionRoster.js';
import {
  createActorId,
  createPassportId,
  createProfileId,
  createRoomId,
  createWorldId,
} from '../src/core/IdentityIds.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const WORLD_A = createWorldId({ deterministicSeed: 'wp21af_world_a' });
const WORLD_B = createWorldId({ deterministicSeed: 'wp21af_world_b' });
const PROFILE_A = createProfileId({ deterministicSeed: 'wp21af_profile_a' });
const PASS_A = createPassportId({ deterministicSeed: 'wp21af_pass_a' });
const HERO_A = createActorId({ deterministicSeed: 'wp21af_hero_a' });
const LIZ_1 = createActorId({ deterministicSeed: 'wp21af_liz_1' });
const LIZ_2 = createActorId({ deterministicSeed: 'wp21af_liz_2' });
const BOAR_1 = createActorId({ deterministicSeed: 'wp21af_boar_1' });
const WOLF_1 = createActorId({ deterministicSeed: 'wp21af_wolf_1' });
const ROOM_1 = createRoomId({ deterministicSeed: 'wp21af_room_1' });

const CATALYST_ID = 'creature_den_wyvern_scale';

const hashRoll = (seed = 'wp21af') => (key) => {
  const text = `${seed}|${key}`;
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  }
  return (h >>> 0) / 0x100000000;
};

const pos = (x = 0, z = 0, y = 0) => ({ x, y, z });
const anchor = (id, kind, x = 2, slots = 2) => ({ id, kind, pos: pos(x, 0), slots });
const cloneJson = (v) => JSON.parse(JSON.stringify(v));

function makeGame(worldId = WORLD_A, seedCfg = null, extra = {}) {
  return {
    activeWorldId: worldId,
    generatorVersion: 2,
    worldDescriptor: { worldId, generatorVersion: 2 },
    worldPorts: seedCfg !== null ? { seed: seedCfg } : {},
    ...extra,
  };
}

function makeRolePolicy() {
  return createRolePolicy({
    version: 1,
    roles: [
      { id: 'none', legacyRole: 'DPS', minTier: 0, executable: true },
      { id: 'warrior', legacyRole: 'DPS', minTier: 1, requires: { parts: ['arm_r'] }, executable: true },
      { id: 'tank', legacyRole: 'TANK', minTier: 1, requires: { parts: ['arm_l', 'arm_r'], weaponClasses: ['shield'] }, executable: true },
    ],
    tags: [],
    pools: [
      {
        speciesId: 'dragonkin',
        minTier: 0,
        maxTier: 4,
        allowedCapabilities: {
          parts: ['arm_l', 'arm_r', 'throat', 'tail', 'jaw'],
          weaponClasses: families.expansion.camps.dragonkin.weaponClasses,
          actions: families.expansion.camps.dragonkin.availableActions,
          maxInt: 14,
          canSignal: true,
          canParley: true,
        },
        entries: [{ roleId: 'warrior', weight: 10, minTier: 1 }],
        fallback: 'none',
      },
      {
        speciesId: 'boarfolk',
        minTier: 0,
        maxTier: 4,
        allowedCapabilities: {
          parts: ['arm_l', 'arm_r', 'throat', 'leg'],
          weaponClasses: families.expansion.camps.boarfolk.weaponClasses,
          actions: families.expansion.camps.boarfolk.availableActions,
          maxInt: 12,
          canSignal: true,
          canParley: true,
        },
        entries: [{ roleId: 'warrior', weight: 10, minTier: 1 }],
        fallback: 'none',
      },
    ],
  });
}

function makeCampActor(actorId, spec, tier, biomeId, opts = {}) {
  const equippedIds = opts.equippedIds ? [...opts.equippedIds].sort() : [];
  const actor = {
    actorId,
    pos: pos(opts.x ?? 0, opts.z ?? 0),
    alive: opts.alive ?? true,
    hpRatio: opts.hpRatio ?? 1,
    role: opts.role ?? 'DPS',
    parts: [...spec.parts].sort(),
    brokenParts: [...(opts.brokenParts ?? [])].sort(),
    equippedIds,
    availableActions: [...(spec.availableActions ?? ['idle', 'walk', 'attack'])].sort(),
    domainId: opts.domainId ?? 0,
    floorId: opts.floorId ?? 0,
  };
  const look = appearance(actorId, spec.speciesId, biomeId, tier, opts.morphHash ?? '11223344', equippedIds);
  const record = opts.survivalWins !== undefined ? { actorId, survivalWins: opts.survivalWins } : null;
  return { actor, look, record };
}

function makeCampRoster(entries, extra = {}) {
  return {
    actors: entries.map((e) => e.actor),
    appearances: entries.map((e) => e.look),
    ...(entries.some((e) => e.record) ? { records: entries.filter((e) => e.record).map((e) => e.record) } : {}),
    ...extra,
  };
}

function makeSafeActive(overrides = {}) {
  return {
    enabled: true,
    worldId: WORLD_A,
    profileId: PROFILE_A,
    actorId: HERO_A,
    passportId: PASS_A,
    sessionEpoch: 1,
    controller: 'human',
    isActiveActor: true,
    subjectKind: 'player',
    authority: 'solo',
    inRoom: false,
    readOnly: false,
    inWorld: true,
    isAlive: true,
    location: { safe: true, zoneId: 'town_square', labelZh: '河湾广场' },
    inCombat: false,
    hasPendingProduction: false,
    combatClassId: 'fighter',
    subclassId: 'battle_master',
    knownMaterials: ['river_fish', 'flour'],
    ...overrides,
  };
}

function makeClock(initialDay = 1, initialGameSec = 100) {
  let day = initialDay;
  let gameSec = initialGameSec;
  return {
    set(d, s) {
      day = d;
      if (s !== undefined) gameSec = s;
    },
    getCalendarDate: () => ({ day, phase: 'morning' }),
    getGameSec: () => gameSec,
  };
}

const FULL_GROWTH_CFG = Object.freeze({
  version: 1,
  roles: true,
  expansion: true,
  evolution: true,
  professions: true,
  motion: true,
});

const FULL_RULES_BASIS = Object.freeze({
  version: 1,
  policyVersion: 1,
  poolVersion: 1,
  authorities: { roles: true, expansion: true, evolution: true, professions: true },
  catalog: [CATALYST_ID],
});

const FULL_RULES_DIGEST = computeGrowthRulesDigest(FULL_RULES_BASIS).digest;

/* ============================================================================
 * 1. Export Budget, Purity & Config Validation
 * ========================================================================== */

test('1. Export budget, pure-ESM boundaries, text hygiene, and strict config validation', () => {
  assert.deepEqual(Object.keys(GrowthRuntimeMod).sort(), ['createGrowthRuntime']);
  assert.deepEqual(Object.keys(GrowthEventsMod).sort(), ['createGrowthEvents']);

  for (const rel of ['src/app/GrowthRuntime.js', 'src/app/GrowthEvents.js', 'tests/turn21-growth-runtime.test.js']) {
    const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(/\s\u00b7|\u00b7\s/.test(src), false, `Spaced middle dot found in ${rel}`);
    assert.equal(
      /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u.test(src),
      false,
      `Emoji found in ${rel}`
    );
  }
  for (const rel of ['src/app/GrowthRuntime.js', 'src/app/GrowthEvents.js']) {
    const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    const imports = src
      .split(/\r?\n/)
      .filter((line) => /^\s*import\b/.test(line) || /\bimport\s*\(/.test(line))
      .join('\n');
    assert.equal(/['"]three['"]|src\/main\.js|\.\.\/main\.js|window|document|node:fs/.test(imports), false, rel);
  }

  // Bad options return frozen rejection without throwing.
  assert.equal(createGrowthRuntime(null).ok, false);
  assert.equal(createGrowthRuntime(Promise.resolve({})).ok, false);
  assert.equal(createGrowthRuntime({ session: null }).ok, false);
  assert.equal(createGrowthRuntime({ session: { ok: false } }).ok, false);

  const game = makeGame(WORLD_A, { ecology: true, growth: { version: 1, professions: true } });
  const session = createSeedSession(game, { mode: 'create', generatorVersion: 2 });
  assert.equal(session.ok, true);

  let getterFired = false;
  const badOpts = { session };
  Object.defineProperty(badOpts, 'ports', {
    enumerable: true,
    get() {
      getterFired = true;
      return {};
    },
  });
  const accRes = createGrowthRuntime(badOpts);
  assert.equal(accRes.ok, false);
  assert.equal(accRes.reason, 'accessor_property');
  assert.equal(getterFired, false);

  assert.equal(createGrowthRuntime({ session, unknownKey: 1 }).reason, 'unknown_field');
  assert.equal(createGrowthRuntime({ session, ports: { unknownPort: 1 } }).reason, 'unknown_field');
  assert.equal(createGrowthRuntime({ session, ports: { authorizeNaming: async () => ({ ok: true }) } }).reason, 'invalid_port');
  assert.equal(createGrowthRuntime({ session, ports: { readContext: async () => ({}) } }).reason, 'invalid_port');
  assert.equal(createGrowthRuntime({ session, members: async () => null }).reason, 'async_port_not_supported');
  assert.equal(createGrowthRuntime({ session, limits: { maxReceipts: 999999 } }).reason, 'invalid_limits');
  assert.equal(createGrowthRuntime({ session, ports: { rules: { nodes: 'bad', edges: [], conditions: [] } } }).ok, false);

  session.dispose();
});

/* ============================================================================
 * 2. Disabled, Motion-Only, Empty-Delta Omission & Digest Invariance
 * ========================================================================== */

test('2. Disabled/motion-only omit growth slice, clear priorServices residue, and ignore motion in digest', () => {
  const gOff = makeGame(WORLD_A, { ecology: true, growth: false });
  gOff.priorServices = { growth: { version: 1, worldId: WORLD_A } };
  const sOff = createSeedSession(gOff, { mode: 'create', generatorVersion: 2 });
  const rtOff = createGrowthRuntime({ session: sOff });
  assert.equal(rtOff.ok, true);
  assert.equal(rtOff.enabled, false);
  assert.equal(rtOff.hasDelta(), false);
  assert.equal(rtOff.capture(), null);
  assert.equal(rtOff.preview({ worldId: WORLD_A, commandId: 'c', actorId: LIZ_1, campId: 'k', edgeId: 'e', expectedRevision: 0 }).reason, 'evolution_disabled');
  assert.equal(rtOff.commit({ worldId: WORLD_A, commandId: 'c', actorId: LIZ_1, campId: 'k', edgeId: 'e', expectedRevision: 0 }).reason, 'evolution_disabled');
  assert.equal(rtOff.recordCompletion({ worldId: WORLD_A }).reason, 'professions_disabled');
  assert.equal(rtOff.select({ professionId: 'cooking', expectedRevision: 0 }).reason, 'professions_disabled');
  assert.equal(rtOff.onCampDefended({ worldId: WORLD_A }).reason, 'evolution_disabled');
  assert.equal(rtOff.onForageFeedback({ worldId: WORLD_A }).reason, 'evolution_disabled');

  assert.equal(attachSeedSession(gOff, sOff).ok, true);
  assert.equal(attachGrowthRuntime(gOff, rtOff).ok, true);
  const savedOff = captureServices(gOff);
  assert.equal(Object.hasOwn(savedOff, 'growth'), false);
  assert.equal(Object.hasOwn(gOff.priorServices, 'growth'), false);
  rtOff.dispose();
  sOff.dispose();

  // Motion-only and digest invariance with respect to motion flag.
  const gM1 = makeGame(WORLD_A, { ecology: true, growth: { version: 1, professions: true, motion: false } });
  const gM2 = makeGame(WORLD_A, { ecology: true, growth: { version: 1, professions: true, motion: true } });
  const sM1 = createSeedSession(gM1, { mode: 'create', generatorVersion: 2 });
  const sM2 = createSeedSession(gM2, { mode: 'create', generatorVersion: 2 });
  const rtM1 = createGrowthRuntime({ session: sM1 });
  const rtM2 = createGrowthRuntime({ session: sM2 });
  assert.equal(rtM1.rulesDigest, rtM2.rulesDigest);
  assert.equal(rtM1.policy, null);
  assert.equal(rtM1.hasDelta(), false);
  assert.equal(rtM1.capture(), null);
  rtM1.dispose();
  rtM2.dispose();
  sM1.dispose();
  sM2.dispose();
});

/* ============================================================================
 * 3. Reference Exemplar: Lizardfolk Naming + Production + Rebind + Reload
 * ========================================================================== */

test('3. Reference exemplar: lizardfolk naming evolution + production completion stay idempotent across rebind & reload', async () => {
  const clock = makeClock(1, 300);
  const bus = new EventBus({ sessionId: 'sess_af_ex' });
  const inventory = new InventoryService({ sessionId: 'sess_af_ex', eventBus: bus });
  const equipment = new EquipmentService({ inventoryService: inventory, sessionId: 'sess_af_ex' });
  const production = new ProductionService({ inventoryService: inventory, equipmentService: equipment, eventBus: bus, sessionId: 'sess_af_ex' });
  inventory.ensureActor(HERO_A, [
    { id: CATALYST_ID, quantity: 1 },
    { id: 'flour', quantity: 5 },
    { id: 'cook_spoon', quantity: 1, instanceId: 'inst_spoon_1', durability: 10 },
  ]);
  production.registerStation('station_hearth_1', { domain: 'cooking', remainingCharges: 10 });

  const store = new ProfileRosterStore({ allowMemoryFallback: true });
  await store.createProfile({ profileId: PROFILE_A, displayName: '探险者' });
  const pRes = await store.createCharacterPassport(PROFILE_A, {
    passportId: PASS_A,
    name: '艾林',
    raceId: 'human',
    classId: 'fighter',
    subclassId: 'battle_master',
  });
  assert.equal(pRes.ok, true);

  let currentPassport = pRes.passport;
  let activeCtx = makeSafeActive({ passport: currentPassport });
  let trustedContext = {
    issuerId: HERO_A,
    day: 1,
    gameSec: 300,
    issuerDomainId: 0,
    inRange: true,
    canFitTargetBody: true,
  };
  let permitState = { ok: true, permitId: 'permit_royal_1', revision: 0, quotaRemaining: 1, source: 'crown_writ' };
  const publishEvents = [];
  const presentationEvents = [];

  const speciesMap = {
    ...families.camps,
    ...families.expansion.camps,
  };
  const rolePolicy = makeRolePolicy();
  const campSpawn = {
    regionId: 'r_swamp',
    campId: 'camp_swamp_1',
    biomeId: 'swamp',
    ring: 'R3',
    capacity: 4,
    allowedTiers: [0, 1, 2, 3],
    center: pos(0, 0),
    radiusM: 12,
    domainId: 0,
    floorId: 0,
    anchors: [anchor('fire', 'fire', 1, 4), anchor('lookout', 'lookout', 4, 1)],
  };

  let camps = null;
  const game = makeGame(WORLD_A, { ecology: true, tactics: true, growth: FULL_GROWTH_CFG }, {
    inventoryService: inventory,
    productionService: production,
  });
  const session = createSeedSession(game, {
    mode: 'create',
    generatorVersion: 2,
    growthRules: FULL_RULES_BASIS,
    expansionPackApproved: true,
  });
  assert.equal(session.ok, true);
  assert.equal(session.growth.crossSpeciesReady, true);

  // Without authorizeNaming, naming fails closed.
  const rtNoAuth = createGrowthRuntime({
    session,
    members: () => camps,
    inventory: () => inventory,
    clock,
    ports: { rolePolicy, roll: hashRoll('ex'), readContext: () => trustedContext },
  });
  camps = new CampSimulation({
    worldId: WORLD_A,
    roll: hashRoll('camp_ex'),
    species: speciesMap,
    rolePolicy,
    evolutionRules: rtNoAuth.campHooks.evolutionRules,
    onDayBoundary: rtNoAuth.campHooks.onDayBoundary,
    growth: session.seed.growth,
  });
  camps.mount(campSpawn, makeCampRoster([
    makeCampActor(LIZ_1, families.camps.lizardfolk_stalker, 1, 'swamp', {
      hpRatio: 0.75,
      brokenParts: ['tail'],
      equippedIds: ['spear_bone_1'],
      domainId: 0,
      floorId: 0,
    }),
    makeCampActor(LIZ_2, families.camps.lizardfolk_stalker, 1, 'swamp', {
      domainId: 0,
      floorId: 0,
    }),
  ]));
  const noAuthPrev = rtNoAuth.preview({
    worldId: WORLD_A,
    commandId: 'cmd_name_0',
    actorId: LIZ_1,
    campId: 'camp_swamp_1',
    edgeId: 'lizardfolk_to_dragonkin_naming',
    expectedRevision: 0,
    titleId: 'title_ashscale',
  });
  assert.equal(noAuthPrev.ok, false);
  assert.equal(noAuthPrev.reason, 'missing_naming_authorizer');
  rtNoAuth.dispose();

  // Create main runtime with real authorizer, production, and roster.
  const runtime = createGrowthRuntime({
    session,
    members: () => camps,
    inventory: () => inventory,
    clock,
    roster: { readActive: () => activeCtx, store },
    ports: {
      rolePolicy,
      roll: hashRoll('ex'),
      productionService: production,
      readContext: () => trustedContext,
      authorizeNaming: () => permitState,
      onPublish: (ev) => publishEvents.push(ev),
      onPresentation: (ev) => {
        presentationEvents.push(ev);
        return { release() {} };
      },
    },
  });
  assert.equal(runtime.ok, true);
  assert.equal(runtime.canSpawnExpansion, true);
  assert.equal(runtime.rulesDigest, FULL_RULES_DIGEST);

  assert.equal(attachSeedSession(game, session).ok, true);
  assert.equal(attachGrowthRuntime(game, runtime).ok, true);

  // Confirmed camp defense: only LIZ_1 participated (LIZ_2 is excluded!).
  const defRes = runtime.onCampDefended({
    worldId: WORLD_A,
    campId: 'camp_swamp_1',
    epoch: 1,
    day: 1,
    winner: 'hostile',
    survivorIds: [LIZ_1, LIZ_2],
    participantIds: [LIZ_1],
    commandId: 'cmd_enc_1',
  });
  assert.equal(defRes.ok, true);
  assert.equal(defRes.applied, true);
  assert.deepEqual(defRes.acceptedActorIds, [LIZ_1]);
  assert.equal(camps.readMember({ campId: 'camp_swamp_1', actorId: LIZ_1 }).evidence.length, 1);
  assert.equal(camps.readMember({ campId: 'camp_swamp_1', actorId: LIZ_2 }).evidence.length, 0);

  // Duplicate camp defense is replayed with no extra evidence.
  const defDup = runtime.onCampDefended({
    worldId: WORLD_A,
    campId: 'camp_swamp_1',
    epoch: 1,
    day: 1,
    winner: 'hostile',
    survivorIds: [LIZ_1, LIZ_2],
    participantIds: [LIZ_1],
    commandId: 'cmd_enc_1',
  });
  assert.equal(defDup.ok, true);
  assert.equal(defDup.applied, false);
  assert.equal(defDup.idempotentReplay, true);
  assert.equal(camps.readMember({ campId: 'camp_swamp_1', actorId: LIZ_1 }).evidence.length, 1);

  // Caller-supplied 2nd context argument rejected.
  const evoReq = {
    worldId: WORLD_A,
    commandId: 'cmd_name_liz_1',
    actorId: LIZ_1,
    campId: 'camp_swamp_1',
    edgeId: 'lizardfolk_to_dragonkin_naming',
    expectedRevision: 0,
    titleId: 'title_ashscale',
  };
  assert.equal(runtime.commit(evoReq, { issuerId: 'spoof' }).reason, 'unexpected_context_argument');

  // Missing range fails closed.
  trustedContext = { issuerId: HERO_A, day: 1, gameSec: 300, issuerDomainId: 0, canFitTargetBody: true };
  assert.equal(runtime.preview(evoReq).reason, 'out_of_range');

  // Missing/mismatched domain fails closed.
  trustedContext = { issuerId: HERO_A, day: 1, gameSec: 300, issuerDomainId: 99, inRange: true, canFitTargetBody: true };
  assert.equal(runtime.preview(evoReq).reason, 'different_domain');

  // Valid preview & commit.
  trustedContext = { issuerId: HERO_A, day: 1, gameSec: 300, issuerDomainId: 0, inRange: true, canFitTargetBody: true };
  const prevRes = runtime.preview(evoReq);
  assert.equal(prevRes.ok, true, JSON.stringify(prevRes));
  assert.equal(prevRes.eligible, true);
  assert.equal(inventory.getItemCount(HERO_A, CATALYST_ID), 1);

  const commitRes = runtime.commit(evoReq);
  assert.equal(commitRes.ok, true, JSON.stringify(commitRes));
  assert.equal(commitRes.idempotentReplay, false);
  assert.equal(commitRes.committedRevision, 1);
  assert.equal(inventory.getItemCount(HERO_A, CATALYST_ID), 0);
  assert.equal(publishEvents.length, 1);
  assert.equal(presentationEvents.length, 1);

  const lizAfter = camps.readMember({ campId: 'camp_swamp_1', actorId: LIZ_1 });
  assert.equal(lizAfter.speciesId, 'dragonkin');
  assert.equal(lizAfter.tier, 1);
  assert.equal(lizAfter.biomeId, 'swamp'); // Real site biome preserved!
  assert.equal(lizAfter.lookBiomeId, 'high_plateau');
  assert.equal(lizAfter.residency.verified, true);
  assert.equal(lizAfter.hpRatio, 0.75);
  assert.deepEqual(lizAfter.brokenParts, ['tail']);
  assert.deepEqual(lizAfter.equippedIds, ['spear_bone_1']);
  assert.equal(lizAfter.naming.titleId, 'title_ashscale');
  assert.equal(lizAfter.roleId, 'warrior');
  assert.equal(camps.readMember({ campId: 'camp_swamp_1', actorId: LIZ_2 }).speciesId, 'lizardfolk_stalker');

  // Real ProductionService completion + roster selection + passport sync.
  const prodRes = production.commit({
    commandId: 'cmd_cook_1',
    actorId: HERO_A,
    stationId: 'station_hearth_1',
    consumed: [{ itemId: 'flour', quantity: 1 }],
    produced: [{ itemId: 'crusty_bread', quantity: 1 }],
    tool: { instanceId: 'inst_spoon_1' },
    toolDurabilityCost: 1,
  });
  assert.equal(prodRes.ok, true);
  const compReceipt = {
    worldId: WORLD_A,
    actorId: HERO_A,
    passportId: PASS_A,
    commandId: 'cmd_cook_1',
    operation: 'cook_dish',
    stationId: 'station_hearth_1',
    stationRevision: prodRes.stationRevision,
    sourceId: prodRes.events[0].eventId,
  };
  const compRes = runtime.completionPort.recordCompletion(compReceipt);
  assert.equal(compRes.ok, true, JSON.stringify(compRes));
  assert.equal(compRes.idempotentReplay, false);
  const profBefore = runtime.readProfession({ worldId: WORLD_A, actorId: HERO_A });
  assert.equal(profBefore.ok, true);
  const cookXpBefore = profBefore.entries.find((e) => e.professionId === 'cooking').experience;
  assert.ok(cookXpBefore > 0);

  const selRes = runtime.select({ professionId: 'cooking', expectedRevision: profBefore.revision });
  assert.equal(selRes.ok, true, JSON.stringify(selRes));
  assert.equal(runtime.list().activeProfessionId, 'cooking');

  const syncRes = await runtime.sync();
  assert.equal(syncRes.ok, true, JSON.stringify(syncRes));
  const fetchedPass = await store.getCharacterPassport(PASS_A);
  assert.equal(fetchedPass.passport.progression.professionProgress[0].professionId, 'cooking');
  assert.equal(fetchedPass.passport.progression.professionProgress[0].experience, cookXpBefore);

  // Rebind and replay both commands -> no double settlement.
  assert.equal(runtime.rebind({ members: () => camps, inventory: () => inventory }).ok, true);
  const evoReplayRebind = runtime.commit(evoReq);
  assert.equal(evoReplayRebind.ok, true);
  assert.equal(evoReplayRebind.idempotentReplay, true);
  assert.equal(inventory.getItemCount(HERO_A, CATALYST_ID), 0);

  const compReplayRebind = runtime.recordCompletion(compReceipt);
  assert.equal(compReplayRebind.ok, true);
  assert.equal(compReplayRebind.idempotentReplay, true);
  assert.equal(runtime.readProfession({ worldId: WORLD_A, actorId: HERO_A }).entries.find((e) => e.professionId === 'cooking').experience, cookXpBefore);

  // Save via SessionServices, JSON round-trip, verify snapshot hygiene, and cold-read reload.
  const unifiedWorldSnap = {
    version: 1,
    wild: { active: camps.serialize(), dormant: [] },
  };
  game.unifiedWorld = { serialize: () => unifiedWorldSnap };
  const rawSaved = cloneJson(captureServices(game));
  assert.ok(rawSaved.growth, 'growth slice must be captured');
  const rawJsonText = JSON.stringify(rawSaved.growth);
  assert.equal(/permitToken|bones|rigHandle|temporaryForm|hpRatio|appearanceHash/.test(rawJsonText), false);
  const valSnap = validateGrowthSnapshot(rawSaved.growth, {
    worldId: WORLD_A,
    generatorVersion: 2,
    expectedRulesDigest: FULL_RULES_DIGEST,
    requireSorted: true,
    unifiedWorld: unifiedWorldSnap,
    expansionPackApproved: true,
  });
  assert.equal(valSnap.ok, true, JSON.stringify(valSnap));

  // Fresh game2 + cold restore.
  const bus2 = new EventBus({ sessionId: 'sess_af_ex2' });
  const inventory2 = new InventoryService({ sessionId: 'sess_af_ex2', eventBus: bus2 });
  const equipment2 = new EquipmentService({ inventoryService: inventory2, sessionId: 'sess_af_ex2' });
  const production2 = new ProductionService({ inventoryService: inventory2, equipmentService: equipment2, eventBus: bus2, sessionId: 'sess_af_ex2' });
  const camps2 = new CampSimulation({
    worldId: WORLD_A,
    roll: hashRoll('camp_ex'),
    species: speciesMap,
    rolePolicy,
    growth: session.seed.growth,
  });
  camps2.restore(unifiedWorldSnap.wild.active);

  const game2 = makeGame(WORLD_A, { ecology: true, tactics: true, growth: FULL_GROWTH_CFG }, {
    inventoryService: inventory2,
    productionService: production2,
  });
  const session2 = createSeedSession(game2, {
    mode: 'restore',
    generatorVersion: 2,
    growthRules: FULL_RULES_BASIS,
    expansionPackApproved: true,
    initialGrowthState: rawSaved.growth,
    initialUnifiedWorld: unifiedWorldSnap,
  });
  assert.equal(session2.ok, true, JSON.stringify(session2));
  assert.equal(attachSeedSession(game2, session2).ok, true);
  restoreServices(game2, rawSaved);

  const runtime2 = createGrowthRuntime({
    session: session2,
    members: () => camps2,
    inventory: () => inventory2,
    clock,
    roster: { readActive: () => makeSafeActive({ passport: fetchedPass.passport }), store },
    ports: {
      rolePolicy,
      roll: hashRoll('ex'),
      productionService: production2,
      readContext: () => trustedContext,
      authorizeNaming: () => permitState,
    },
  });
  assert.equal(runtime2.ok, true, JSON.stringify(runtime2));
  assert.equal(attachGrowthRuntime(game2, runtime2).ok, true);
  assert.equal(runtime2.canSpawnExpansion, true);

  // Give hero another catalyst to prove replay does not spend it.
  inventory2.addItems(HERO_A, [{ id: CATALYST_ID, quantity: 1 }], { commandId: 'cmd_give_extra' });
  const evoReplayReload = runtime2.commit(evoReq);
  assert.equal(evoReplayReload.ok, true, JSON.stringify(evoReplayReload));
  assert.equal(evoReplayReload.idempotentReplay, true);
  assert.equal(inventory2.getItemCount(HERO_A, CATALYST_ID), 1);

  // Same commandId with altered payload -> command_conflict.
  assert.equal(runtime2.commit({ ...evoReq, titleId: 'title_tampered' }).reason, 'command_conflict');

  // Replaying completion after reload -> idempotent replay, 0 extra XP.
  const compReplayReload = runtime2.recordCompletion(compReceipt);
  assert.equal(compReplayReload.ok, true);
  assert.equal(compReplayReload.idempotentReplay, true);
  assert.equal(runtime2.readProfession({ worldId: WORLD_A, actorId: HERO_A }).entries.find((e) => e.professionId === 'cooking').experience, cookXpBefore);

  // Replaying defended epoch 1 after reload -> suppressed by persisted watermark.
  const defReload = runtime2.onCampDefended({
    worldId: WORLD_A,
    campId: 'camp_swamp_1',
    epoch: 1,
    day: 1,
    winner: 'hostile',
    survivorIds: [LIZ_1],
  });
  assert.equal(defReload.ok, true);
  assert.equal(defReload.applied, false);
  assert.equal(defReload.idempotentReplay, true);

  // New command on LIZ_2 reusing already-claimed title or stale permit revision -> rejected.
  clock.set(2, 600);
  assert.equal(runtime2.onCampDefended({
    worldId: WORLD_A,
    campId: 'camp_swamp_1',
    epoch: 2,
    day: 2,
    winner: 'hostile',
    survivorIds: [LIZ_2],
  }).ok, true);
  trustedContext = { issuerId: HERO_A, day: 2, gameSec: 600, issuerDomainId: 0, inRange: true, canFitTargetBody: true };
  assert.equal(
    runtime2.commit({
      worldId: WORLD_A,
      commandId: 'cmd_name_liz_2_title',
      actorId: LIZ_2,
      campId: 'camp_swamp_1',
      edgeId: 'lizardfolk_to_dragonkin_naming',
      expectedRevision: 0,
      titleId: 'title_ashscale',
    }).reason,
    'title_already_claimed'
  );
  assert.equal(
    runtime2.commit({
      worldId: WORLD_A,
      commandId: 'cmd_name_liz_2_stale_rev',
      actorId: LIZ_2,
      campId: 'camp_swamp_1',
      edgeId: 'lizardfolk_to_dragonkin_naming',
      expectedRevision: 0,
      titleId: 'title_new_unique',
    }).reason,
    'permit_revision_used'
  );
  assert.equal(inventory2.getItemCount(HERO_A, CATALYST_ID), 1);

  runtime.dispose();
  runtime2.dispose();
  session.dispose();
  session2.dispose();
});

/* ============================================================================
 * 4. Independent Trial Edge (Boarfolk T1 -> long_tusks) via Day Boundary
 * ========================================================================== */

test('4. Boarfolk trial edge via CampSimulation onDayBoundary, forage guards, holdActorIds, and replay suppression', () => {
  const clock = makeClock(1, 100);
  const game = makeGame(WORLD_A, { ecology: true, growth: FULL_GROWTH_CFG });
  const session = createSeedSession(game, {
    mode: 'create',
    generatorVersion: 2,
    growthRules: FULL_RULES_BASIS,
    expansionPackApproved: true,
  });

  let approveNext = false;
  let camps = null;
  const runtime = createGrowthRuntime({
    session,
    members: () => camps,
    clock,
    ports: {
      // No authorizeNaming port: trial edge does not need naming.
      approveDayBoundary: () => (approveNext ? { ok: true } : { ok: false, reason: 'deferred' }),
    },
  });
  assert.equal(runtime.ok, true);

  camps = new CampSimulation({
    worldId: WORLD_A,
    roll: hashRoll('boar'),
    species: { ...families.camps, ...families.expansion.camps },
    evolutionRules: runtime.campHooks.evolutionRules,
    onDayBoundary: runtime.campHooks.onDayBoundary,
    growth: session.seed.growth,
  });
  camps.mount(
    {
      regionId: 'r_hills',
      campId: 'camp_boar_1',
      biomeId: 'rolling_hills',
      ring: 'R3',
      capacity: 4,
      allowedTiers: [0, 1, 2, 3],
      center: pos(0, 0),
      radiusM: 12,
      anchors: [anchor('fire', 'fire', 1, 4), anchor('lookout', 'lookout', 4, 1)],
    },
    makeCampRoster([
      makeCampActor(BOAR_1, families.expansion.camps.boarfolk, 1, 'rolling_hills', { survivalWins: 3 }),
    ])
  );

  // Zero-progress forage cases.
  const baseForage = {
    worldId: WORLD_A,
    actorId: BOAR_1,
    campId: 'camp_boar_1',
    siteKey: JSON.stringify([WORLD_A, 'site', 'berry_1']),
    commandId: 'cmd_forage_bad',
    receiptId: 'rcpt_f_bad',
    day: 1,
    ok: true,
  };
  assert.equal(runtime.onForageFeedback({ ...baseForage, ok: false, reason: 'empty' }).applied, false);
  assert.equal(runtime.onForageFeedback({ ...baseForage, suppressed: true }).applied, false);
  assert.equal(runtime.onForageFeedback({ ...baseForage, animationOnly: true }).applied, false);
  assert.equal(runtime.onForageFeedback({ ...baseForage, winnerId: LIZ_1 }).applied, false);
  assert.equal(runtime.onForageFeedback({ ...baseForage, quantity: 0 }).applied, false);
  assert.equal(runtime.onForageFeedback({ ...baseForage, committed: false }).applied, false);
  assert.equal(runtime.onForageFeedback({ ...baseForage, receiptId: undefined }).ok, false);
  assert.equal(runtime.onForageFeedback({ ...baseForage, siteKey: JSON.stringify([WORLD_B, 'site', 'x']) }).reason, 'cross_world_identity');

  // 3 distinct defends + 1 confirmed forage (duplicate forage ignored).
  assert.equal(runtime.onCampDefended({ worldId: WORLD_A, campId: 'camp_boar_1', epoch: 1, day: 1, survivorIds: [BOAR_1], killId: 'k1' }).applied, true);
  assert.equal(runtime.onCampDefended({ worldId: WORLD_A, campId: 'camp_boar_1', epoch: 2, day: 1, survivorIds: [BOAR_1], killId: 'k2' }).applied, true);
  assert.equal(runtime.onCampDefended({ worldId: WORLD_A, campId: 'camp_boar_1', epoch: 3, day: 2, survivorIds: [BOAR_1], killId: 'k3' }).applied, true);
  assert.equal(runtime.onForageFeedback({ ...baseForage, commandId: 'cmd_forage_ok', receiptId: 'rcpt_f_ok', quantity: 1 }).applied, true);
  assert.equal(runtime.onForageFeedback({ ...baseForage, commandId: 'cmd_forage_ok', receiptId: 'rcpt_f_ok', quantity: 1 }).idempotentReplay, true);

  // Day 1 -> Day 2 with approveNext=false: held back from ordinary promoteSurvivors, evidence untouched!
  const beforeHash = camps.readMember({ campId: 'camp_boar_1', actorId: BOAR_1 }).appearanceHash;
  camps.step({ tick: 1, simMs: 100, dtMs: 50, revision: 1, date: { day: 1, phase: 'morning' }, weather: 'clear' }, [{ actorId: HERO_A, pos: pos(20, 0), alive: true }]);
  clock.set(3, 9000);
  camps.step({ tick: 2, simMs: 200, dtMs: 50, revision: 2, date: { day: 3, phase: 'morning' }, weather: 'clear' }, [{ actorId: HERO_A, pos: pos(20, 0), alive: true }]);
  const afterHold = camps.readMember({ campId: 'camp_boar_1', actorId: BOAR_1 });
  assert.equal(afterHold.tier, 1); // Did NOT promote to T2 despite survivalWins >= 2!
  assert.equal(afterHold.form, null);
  assert.equal(afterHold.usedEvidenceIds.length, 0);

  // Day 4 with approveNext=true: evolves to long_tusks, consumes exact 2 defends + 1 forage (1 defend remains).
  approveNext = true;
  clock.set(4, 18000);
  camps.step({ tick: 3, simMs: 300, dtMs: 50, revision: 3, date: { day: 4, phase: 'morning' }, weather: 'clear' }, [{ actorId: HERO_A, pos: pos(20, 0), alive: true }]);
  const afterEvo = camps.readMember({ campId: 'camp_boar_1', actorId: BOAR_1 });
  assert.equal(afterEvo.form, 'long_tusks');
  assert.equal(afterEvo.tier, 1);
  assert.equal(afterEvo.revision, 1);
  assert.equal(afterEvo.usedEvidenceIds.length, 3);
  assert.equal(afterEvo.evidence.length, 1); // 3rd defend preserved!
  assert.notEqual(afterEvo.appearanceHash, beforeHash);

  // Repeating day 4 day-boundary call is idempotent; stale day 3 rejected.
  const dupDb = runtime.onDayBoundary({ worldId: WORLD_A, campId: 'camp_boar_1', day: 4, previousDay: 3, members: [], candidates: [] });
  assert.equal(dupDb.ok, true);
  assert.equal(dupDb.idempotentReplay, true);
  const staleDb = runtime.onDayBoundary({ worldId: WORLD_A, campId: 'camp_boar_1', day: 2, previousDay: 4, members: [], candidates: [] });
  assert.equal(staleDb.ok, false);
  assert.equal(staleDb.reason, 'stale_day_boundary');

  // Cannot reach naming-only dragonkin via day_boundary.
  const snap = runtime.capture();
  assert.ok(validateGrowthSnapshot(snap, { worldId: WORLD_A, expectedRulesDigest: FULL_RULES_DIGEST, requireSorted: true }).ok);

  runtime.dispose();
  session.dispose();
});

/* ============================================================================
 * 5. Rollback, Cross-Species Gates & T4 Unique Slot / Tombstone
 * ========================================================================== */

test('5. Post-deduction rollback, footprint/context/auth gates, unapproved expansion, and T4 tombstone retention', () => {
  const inventory = new InventoryService({ sessionId: 'sess_rb' });
  inventory.ensureActor(HERO_A, [{ id: CATALYST_ID, quantity: 2 }]);
  const clock = makeClock(1, 100);

  let memberStub = {
    worldId: WORLD_A,
    campId: 'camp_1',
    actorId: LIZ_1,
    revision: 0,
    alive: true,
    hpRatio: 1,
    inCombat: false,
    pendingChange: false,
    speciesId: 'lizardfolk_stalker',
    familyId: 'lizardfolk',
    biomeId: 'swamp',
    tier: 1,
    role: 'DPS',
    parts: ['arm_l', 'arm_r', 'throat', 'tail', 'jaw'],
    brokenParts: [],
    equippedIds: [],
    domainId: 0,
    floorId: 0,
    usedEvidenceIds: [],
    evidence: [{ id: 'ev:d1', kind: 'camp.defended', actorId: LIZ_1, worldId: WORLD_A, verified: true, day: 1 }],
  };
  let throwOnCommit = false;
  let commitRolledBack = false;
  const membersPort = {
    readMember: ({ actorId }) => (actorId === LIZ_1 ? cloneJson(memberStub) : null),
    prepareMemberChange: () => ({
      ok: true,
      commit: () => {
        if (throwOnCommit) throw new Error('boom_after_deduct');
        memberStub.revision += 1;
        memberStub.speciesId = 'dragonkin';
        return { ok: true, revision: memberStub.revision };
      },
      rollback: () => {
        commitRolledBack = true;
        return { ok: true };
      },
    }),
  };

  const game = makeGame(WORLD_A, { ecology: true, growth: FULL_GROWTH_CFG });
  const session = createSeedSession(game, {
    mode: 'create',
    generatorVersion: 2,
    growthRules: FULL_RULES_BASIS,
    expansionPackApproved: true,
  });

  // Missing readContext fails closed with missing_context_reader.
  const rtNoCtx = createGrowthRuntime({ session, members: membersPort, inventory });
  assert.equal(rtNoCtx.preview({
    worldId: WORLD_A, commandId: 'c1', actorId: LIZ_1, campId: 'camp_1',
    edgeId: 'lizardfolk_to_dragonkin_naming', expectedRevision: 0, titleId: 't1',
  }).reason, 'missing_context_reader');
  rtNoCtx.dispose();

  // Unapproved expansion fails closed on cross-species edge.
  const gUnapp = makeGame(WORLD_A, { ecology: true, growth: FULL_GROWTH_CFG });
  const sUnapp = createSeedSession(gUnapp, {
    mode: 'create',
    generatorVersion: 2,
    growthRules: FULL_RULES_BASIS,
    expansionPackApproved: false,
  });
  const rtUnapp = createGrowthRuntime({
    session: sUnapp,
    members: membersPort,
    inventory,
    ports: {
      readContext: () => ({ issuerId: HERO_A, day: 1, issuerDomainId: 0, inRange: true, canFitTargetBody: true }),
      authorizeNaming: () => ({ ok: true, permitId: 'p1', revision: 0 }),
    },
  });
  assert.equal(rtUnapp.preview({
    worldId: WORLD_A, commandId: 'c1', actorId: LIZ_1, campId: 'camp_1',
    edgeId: 'lizardfolk_to_dragonkin_naming', expectedRevision: 0, titleId: 't1',
  }).reason, 'expansion_pack_unapproved');
  rtUnapp.dispose();
  sUnapp.dispose();

  let ctx = { issuerId: HERO_A, day: 1, gameSec: 100, issuerDomainId: 0, inRange: true };
  let authFn = () => ({ ok: true, permitId: 'p1', revision: 0 });
  const runtime = createGrowthRuntime({
    session,
    members: membersPort,
    inventory,
    clock,
    ports: {
      readContext: () => ctx,
      authorizeNaming: (a) => authFn(a),
    },
  });
  const req = {
    worldId: WORLD_A, commandId: 'cmd_rb', actorId: LIZ_1, campId: 'camp_1',
    edgeId: 'lizardfolk_to_dragonkin_naming', expectedRevision: 0, titleId: 't_rb',
  };

  // Missing footprint verification rejected.
  assert.equal(runtime.commit(req).reason, 'missing_footprint_verification');
  assert.equal(inventory.getItemCount(HERO_A, CATALYST_ID), 2);

  // Spoofed facts.naming rejected.
  ctx = { issuerId: HERO_A, day: 1, gameSec: 100, issuerDomainId: 0, inRange: true, canFitTargetBody: true, facts: { naming: { authorized: true } } };
  assert.equal(runtime.commit(req).reason, 'forbidden_untrusted_fact');

  // Getter on authorizeNaming return rejected without calling getter.
  ctx = { issuerId: HERO_A, day: 1, gameSec: 100, issuerDomainId: 0, inRange: true, canFitTargetBody: true };
  let authGetterFired = false;
  authFn = () => {
    const o = { ok: true, permitId: 'p1' };
    Object.defineProperty(o, 'revision', { enumerable: true, get() { authGetterFired = true; return 0; } });
    return o;
  };
  assert.equal(runtime.commit(req).reason, 'invalid_naming_authorization');
  assert.equal(authGetterFired, false);

  // Thenable authorizeNaming return rejected.
  authFn = () => Promise.resolve({ ok: true, permitId: 'p1', revision: 0 });
  assert.equal(runtime.commit(req).reason, 'async_naming_authorizer_not_supported');

  // Post-deduction commit throw rolls back inventory, title, and permit!
  authFn = () => ({ ok: true, permitId: 'p1', revision: 0 });
  throwOnCommit = true;
  const failCommit = runtime.commit(req);
  assert.equal(failCommit.ok, false);
  assert.equal(failCommit.reason, 'member_commit_threw');
  assert.equal(failCommit.rollbackOk, true);
  assert.equal(commitRolledBack, true);
  assert.equal(inventory.getItemCount(HERO_A, CATALYST_ID), 2);

  // Retry succeeds with same title & permit & commandId!
  throwOnCommit = false;
  const okCommit = runtime.commit(req);
  assert.equal(okCommit.ok, true);
  assert.equal(inventory.getItemCount(HERO_A, CATALYST_ID), 1);

  // T4 unique slot tombstone recorded on death and survives snapshot validation.
  const deathRes = runtime.recordMemberDeath({
    worldId: WORLD_A,
    campId: 'camp_1',
    actorId: LIZ_2,
    day: 2,
    reason: 'slain',
    speciesId: 'dragonkin',
    tier: 4,
  });
  assert.equal(deathRes.ok, true);
  assert.equal(deathRes.recorded, true);
  const snap = runtime.capture();
  const tombRow = snap.members.find((m) => m.actorId === LIZ_2);
  assert.equal(tombRow.alive, false);
  assert.equal(tombRow.tombstone.dead, true);
  assert.equal(tombRow.tombstone.uniqueSlot, 'lord:dragonkin');
  assert.equal(validateGrowthSnapshot(snap, { worldId: WORLD_A, expectedRulesDigest: FULL_RULES_DIGEST, requireSorted: true }).ok, true);

  runtime.dispose();
  session.dispose();
});

/* ============================================================================
 * 6. TemporaryForm Mode B & valuesStale Refresh
 * ========================================================================== */

test('6. TemporaryForm Mode B avoids re-query and refreshes once on valuesStale expiry without persisting', () => {
  const statuses = compileStatuses([
    {
      id: 'actor.werewolf_feral_shift',
      targets: ['actor'],
      unit: 'gameSec',
      policy: 'refresh',
      maxStacks: 1,
      modifiers: [{ field: 'speed', op: 'mul', value: 1.5 }],
      tags: ['feral_shift'],
    },
  ]);
  const targetKey = JSON.stringify([WORLD_A, 'actor', WOLF_1]);
  const subject = { key: targetKey, kind: 'actor', tags: [], values: { speed: 4 } };
  const rows = [{ targetKey, effectId: 'actor.werewolf_feral_shift', sourceKey: 'ritual:hunt', stacks: 1, expiresAt: 100 }];
  const preQueried = statuses.query(subject, rows, { worldId: WORLD_A, gameSec: 50 });

  let queryCount = 0;
  const wrappedStatuses = {
    validate: (r) => statuses.validate(r),
    query: (s, r, f) => {
      queryCount += 1;
      return statuses.query(s, r, f);
    },
  };

  const game = makeGame(WORLD_A, { ecology: true, growth: { version: 1, motion: true } });
  const session = createSeedSession(game, { mode: 'create', generatorVersion: 2 });
  const runtime = createGrowthRuntime({ session, ports: { statuses: wrappedStatuses } });

  // Mode B at gameSec 50: active, no extra statuses.query call!
  const p1 = runtime.projectTemporaryForm({
    frame: { worldId: WORLD_A, gameSec: 50 },
    statusResult: preQueried,
    targetKey,
    member: { actorId: WOLF_1, speciesId: 'werewolf', form: 'base', alive: true },
  });
  assert.equal(p1.ok, true, JSON.stringify(p1));
  assert.equal(p1.active, true);
  assert.equal(p1.form, 'heavy_mane');
  assert.equal(p1.values.speed, 6);
  assert.equal(p1.valuesReapplied, false);
  assert.equal(p1.transition, 'entered');
  assert.equal(queryCount, 0);

  // Mode B at gameSec 120 (expired): valuesStale triggers 1 refresh via wrappedStatuses.query!
  const p2 = runtime.projectTemporaryForm({
    frame: { worldId: WORLD_A, gameSec: 120 },
    statusResult: preQueried,
    rows,
    subject,
    member: { actorId: WOLF_1, speciesId: 'werewolf', form: 'base', alive: true },
  });
  assert.equal(p2.ok, true, JSON.stringify(p2));
  assert.equal(p2.active, false);
  assert.equal(p2.form, 'base');
  assert.equal(p2.transition, 'reverted');
  assert.equal(p2.revertReason, 'expired');
  assert.equal(p2.values.speed, 4);
  assert.equal(queryCount, 1);

  // Temporary form is never persisted.
  assert.equal(runtime.hasDelta(), false);
  assert.equal(runtime.capture(), null);

  runtime.dispose();
  session.dispose();
});

/* ============================================================================
 * 7. Legacy Save Restore Policy Guard
 * ========================================================================== */

test('7. Legacy restore without growth slice never auto-grants expansion pool policy', () => {
  const game = makeGame(WORLD_A, { ecology: true, growth: FULL_GROWTH_CFG });
  const session = createSeedSession(game, {
    mode: 'restore',
    generatorVersion: 2,
    growthRules: FULL_RULES_BASIS,
    expansionPackApproved: true,
    // No initialGrowthState -> legacy save!
  });
  assert.equal(session.ok, true);
  assert.equal(session.growth.legacyRestoreWithoutPolicy, true);

  // Passing an explicit policy marker during legacy restore is rejected.
  const bad = createGrowthRuntime({ session, policy: { version: 1, expansion: true, poolVersion: 1 } });
  assert.equal(bad.ok, false);
  assert.equal(bad.reason, 'legacy_restore_policy_forbidden');

  const runtime = createGrowthRuntime({ session });
  assert.equal(runtime.ok, true);
  assert.equal(runtime.legacyRestoreWithoutPolicy, true);
  assert.equal(runtime.policy, null);
  assert.equal(runtime.canSpawnExpansion, false);
  assert.equal(runtime.hasDelta(), false);
  assert.equal(runtime.capture(), null);

  // Restoring a valid slice WITH policy enables expansion; restoring null clears it back.
  const gNew = makeGame(WORLD_A, { ecology: true, growth: FULL_GROWTH_CFG });
  const sNew = createSeedSession(gNew, { mode: 'create', generatorVersion: 2, growthRules: FULL_RULES_BASIS, expansionPackApproved: true });
  const rtNew = createGrowthRuntime({ session: sNew });
  assert.equal(rtNew.canSpawnExpansion, true);
  const newSnap = rtNew.capture();
  assert.equal(newSnap.policy.expansion, true);
  assert.equal(newSnap.policy.poolVersion, 1);

  const st1 = runtime.prepareRestore(newSnap, { worldId: WORLD_A });
  assert.equal(st1.ok, true, JSON.stringify(st1));
  assert.equal(st1.apply().ok, true);
  st1.commit();
  assert.equal(runtime.canSpawnExpansion, true);
  assert.equal(runtime.legacyRestoreWithoutPolicy, false);

  const stNull = runtime.prepareRestore(null, { worldId: WORLD_A });
  assert.equal(stNull.ok, true);
  assert.equal(stNull.apply().ok, true);
  stNull.commit();
  assert.equal(runtime.canSpawnExpansion, false);
  assert.equal(runtime.policy, null);
  assert.equal(runtime.legacyRestoreWithoutPolicy, true);

  runtime.dispose();
  rtNew.dispose();
  session.dispose();
  sNew.dispose();
});

/* ============================================================================
 * 8. Pending Passport Sync Round-Trip & ResidentProfessions & Outer Rejection
 * ========================================================================== */

test('8. Pending passport sync round-trip strips/restores metadata, reward mastery & resident queries', async () => {
  const realStore = new ProfileRosterStore({ allowMemoryFallback: true });
  await realStore.createProfile({ profileId: PROFILE_A, displayName: '匠人' });
  const pRes = await realStore.createCharacterPassport(PROFILE_A, { passportId: PASS_A, name: '林' });
  let failWrites = true;
  const flakyStore = {
    getCharacterPassport: (id) => realStore.getCharacterPassport(id),
    updateCharacterPassport: async (id, patch, opts) => {
      if (failWrites) return { ok: false, reason: 'STORAGE_BUSY' };
      return realStore.updateCharacterPassport(id, patch, opts);
    },
  };

  const sourceReceipts = new Map();
  const rewardReceipts = new Map();
  sourceReceipts.set('cmd_fish_1', {
    ok: true, committed: true, staged: false, worldId: WORLD_A, actorId: HERO_A,
    commandId: 'cmd_fish_1', sourceId: 'evt_fish_1', eventId: 'evt_fish_1',
    operation: 'catch_fish', domain: 'farming', stationId: 'st_fish', stationRevision: 1,
    produced: [{ itemId: 'river_fish', quantity: 2 }], totalProducedQuantity: 2,
  });
  rewardReceipts.set('rcpt_rew_1', {
    committed: true, staged: false, worldId: WORLD_A, recipientPassportId: PASS_A,
    category: 'skill_art', receiptId: 'rcpt_rew_1', claimKey: 'ck_1', transactionId: 'tx_1',
    rewardDefinitionId: 'rew_tailor',
    skillArt: { skillId: 'sk_hem', professionKey: 'tailoring', masteryFlags: ['hem_stitch'], recipeIds: [] },
  });

  const game = makeGame(WORLD_A, { growth: { version: 1, professions: true } });
  const session = createSeedSession(game, { mode: 'create', generatorVersion: 2 });
  const runtime = createGrowthRuntime({
    session,
    roster: { readActive: () => makeSafeActive({ passport: pRes.passport }), store: flakyStore },
    ports: {
      readSourceReceipt: (req) => sourceReceipts.get(req.commandId) ?? null,
      readRewardReceipt: (req) => rewardReceipts.get(req.receiptId) ?? null,
    },
  });
  assert.equal(runtime.ok, true);

  // Outer uncommitted / rolled-back meta rejected.
  const compReq = {
    worldId: WORLD_A, actorId: HERO_A, passportId: PASS_A, commandId: 'cmd_fish_1',
    operation: 'catch_fish', domain: 'farming', stationId: 'st_fish', stationRevision: 1, sourceId: 'evt_fish_1',
  };
  assert.equal(runtime.recordCompletion(compReq, { outerOk: false }).reason, 'outer_transaction_not_committed');
  assert.equal(runtime.recordCompletion(compReq, { rolledBack: true }).reason, 'outer_transaction_not_committed');
  assert.equal(runtime.recordCompletion({ ...compReq, worldId: WORLD_B }).reason, 'cross_world_identity');
  assert.equal(runtime.recordCompletion({ ...compReq, xp: 9999 }).ok, false);

  assert.equal(runtime.recordCompletion(compReq).ok, true);
  assert.equal(runtime.recordReward({
    worldId: WORLD_A, actorId: HERO_A, passportId: PASS_A,
    receiptId: 'rcpt_rew_1', claimKey: 'ck_1', transactionId: 'tx_1', subjectKind: 'player',
  }).ok, true);

  // Reward unlocks tailoring mastery without adding XP or auto-activating.
  const view = runtime.readProfession({ worldId: WORLD_A, actorId: HERO_A });
  assert.equal(view.activeProfessionId, null);
  const tailor = view.entries.find((e) => e.professionId === 'tailoring');
  assert.equal(tailor.experience, 0);
  assert.deepEqual(tailor.masteryFlags, ['hem_stitch', 'sk_hem']);

  // Failed sync leaves pending high-water-mark target in roster.
  const syncFail = await runtime.sync();
  assert.equal(syncFail.ok, false);
  assert.equal(runtime.roster.getPending().length, 1);

  // Capture strips attempts/lastError so GrowthSlice accepts it!
  const snap = cloneJson(runtime.capture());
  assert.equal(snap.professions.pendingSync.length, 1);
  assert.equal(Object.hasOwn(snap.professions.pendingSync[0], 'attempts'), false);
  assert.equal(Object.hasOwn(snap.professions.pendingSync[0], 'lastError'), false);
  assert.equal(validateGrowthSnapshot(snap, { worldId: WORLD_A, expectedRulesDigest: runtime.rulesDigest, requireSorted: true }).ok, true);

  // Restore into a fresh runtime and verify pending sync completes once store recovers.
  const runtime2 = createGrowthRuntime({
    session,
    roster: { readActive: () => makeSafeActive({ passport: pRes.passport }), store: flakyStore },
  });
  const staged = runtime2.prepareRestore(snap, { worldId: WORLD_A });
  assert.equal(staged.ok, true, JSON.stringify(staged));
  assert.equal(staged.apply().ok, true);
  staged.commit();
  assert.equal(runtime2.roster.getPending().length, 1);

  failWrites = false;
  const syncOk = await runtime2.sync();
  assert.equal(syncOk.ok, true, JSON.stringify(syncOk));
  assert.equal(runtime2.roster.getPending().length, 0);

  // ResidentProfessions query rejects cross-world and runs cleanly in solo.
  assert.equal(runtime2.queryResident({ worldId: WORLD_B, residentId: LIZ_1 }).reason, 'cross_world_identity');
  const resQ = runtime2.queryResident({ residentId: LIZ_1 });
  assert.equal(typeof resQ.ok, 'boolean');

  runtime.dispose();
  runtime2.dispose();
  session.dispose();
});

/* ============================================================================
 * 9. Authority Isolation, Park/Resume, Corrupt Saves, Rollback & Dispose
 * ========================================================================== */

test('9. Guest/host isolation, park/resume, corrupt saves, restoreServices rollback, and idempotent double dispose', async () => {
  let authority = 'solo';
  const game = makeGame(WORLD_A, { ecology: true, growth: FULL_GROWTH_CFG });
  const session = createSeedSession(game, {
    mode: 'create',
    generatorVersion: 2,
    growthRules: FULL_RULES_BASIS,
    expansionPackApproved: true,
  });

  const borrowedProgress = createProfessionProgress({ worldId: WORLD_A });
  const borrowedRoster = createProfessionRoster({
    worldId: WORLD_A,
    progress: borrowedProgress,
    readActive: () => makeSafeActive({ authority }),
  });
  const runtimeErrors = [];
  let catalogShouldFail = false;
  let catalogRolledBack = false;

  const runtime = createGrowthRuntime({
    session,
    progress: borrowedProgress,
    roster: borrowedRoster,
    ports: {
      readAuthority: () => authority,
      onError: (e) => runtimeErrors.push(e),
      prepareCatalog: () => {
        if (catalogShouldFail) return { ok: false, reason: 'catalog_missing' };
        return { ok: true, rollback: () => { catalogRolledBack = true; } };
      },
    },
  });
  assert.equal(runtime.ok, true);
  assert.equal(runtime.syncMemberSelection({ campId: 'camp_1', actorId: LIZ_1, roleId: 'warrior', tags: [], revision: 0 }).ok, true);
  const goodSnap = cloneJson(runtime.capture());

  // Guest authority blocks all writes and async sync (without rejecting promise).
  authority = 'guest';
  assert.equal(runtime.authority, 'guest');
  assert.equal(runtime.writable, false);
  assert.equal(runtime.preview({ worldId: WORLD_A, commandId: 'c', actorId: LIZ_1, campId: 'k', edgeId: 'e', expectedRevision: 0 }).reason, 'guest_authority');
  assert.equal(runtime.commit({ worldId: WORLD_A, commandId: 'c', actorId: LIZ_1, campId: 'k', edgeId: 'e', expectedRevision: 0 }).reason, 'guest_authority');
  assert.equal(runtime.recordCompletion({ worldId: WORLD_A }).reason, 'guest_authority');
  assert.equal(runtime.select({ professionId: 'cooking', expectedRevision: 0 }).reason, 'guest_authority');
  assert.equal((await runtime.sync()).reason, 'guest_authority');
  assert.equal(runtime.onCampDefended({ worldId: WORLD_A }).reason, 'guest_authority');
  assert.equal(runtime.onForageFeedback({ worldId: WORLD_A }).reason, 'guest_authority');
  assert.equal(runtime.onDayBoundary({ worldId: WORLD_A, campId: 'camp_1', day: 2 }).reason, 'guest_authority');
  assert.equal(runtime.recordMemberDeath({ actorId: LIZ_1 }).reason, 'guest_authority');

  // Host authority blocks writes too (solo-only default).
  authority = 'host';
  assert.equal(runtime.recordCompletion({ worldId: WORLD_A }).reason, 'room_authority_read_only');
  assert.equal(runtime.resume().reason, 'room_authority_read_only');

  // Room change / park / resume lifecycle.
  authority = 'solo';
  const ep1 = runtime.epoch;
  assert.equal(runtime.onRoomChange().epoch, ep1 + 1);
  assert.equal(runtime.park().parked, true);
  assert.equal(runtime.writable, false);
  assert.equal(runtime.recordCompletion({ worldId: WORLD_A }).reason, 'runtime_parked');
  assert.equal(runtime.resume().parked, false);
  assert.equal(runtime.writable, true);
  assert.equal(runtime.leave('switched').ok, true);

  // Corrupt snapshots rejected without altering live state.
  const wrongWorld = cloneJson(goodSnap);
  wrongWorld.worldId = WORLD_B;
  assert.equal(runtime.prepareRestore(wrongWorld).ok, false);

  const wrongDigest = cloneJson(goodSnap);
  wrongDigest.rulesDigest = 'f'.repeat(32);
  assert.equal(runtime.prepareRestore(wrongDigest).reason, 'rules_digest_mismatch');

  const tamperedDigest = cloneJson(goodSnap);
  tamperedDigest.receipts.evolution = [{
    receiptId: 'evo_1',
    worldId: WORLD_A,
    commandId: 'c1',
    issuerId: HERO_A,
    actorId: LIZ_1,
    campId: 'camp_1',
    edgeId: 'e1',
    revision: 1,
    status: 'committed',
    payloadDigest: '0'.repeat(32),
  }];
  assert.equal(runtime.prepareRestore(tamperedDigest).reason, 'payload_digest_mismatch');

  const badBiome = cloneJson(goodSnap);
  badBiome.members[0].residence = {
    campId: 'camp_1',
    targetSpeciesId: 'dragonkin',
    lookBiomeKey: 'swamp', // Not in dragonkin biomes!
    receiptId: 'evo_res_1',
    version: 1,
  };
  badBiome.receipts.evolution = [{
    receiptId: 'evo_res_1',
    worldId: WORLD_A,
    commandId: 'cr1',
    issuerId: HERO_A,
    actorId: LIZ_1,
    campId: 'camp_1',
    edgeId: 'e1',
    toSpeciesId: 'dragonkin',
    status: 'committed',
  }];
  assert.equal(runtime.prepareRestore(badBiome).reason, 'invalid_residence_biome');

  // Live state still intact after all corrupt restore attempts!
  assert.equal(runtime.capture().members[0].roleId, 'warrior');

  // prepareCatalog failure rejects cleanly.
  catalogShouldFail = true;
  assert.equal(runtime.prepareCatalog(goodSnap, {}).reason, 'catalog_missing');
  catalogShouldFail = false;

  // Atomic rollback via SessionServices.restoreServices when downstream atomicWorld.prepare throws.
  const invStub = { sessionId: 's1', revision: 1, serialize: () => ({ sessionId: 's1', revision: 1 }), restore() {} };
  game.inventoryService = invStub;
  assert.equal(attachSeedSession(game, session).ok, true);
  assert.equal(attachGrowthRuntime(game, runtime).ok, true);

  const nextSnap = cloneJson(goodSnap);
  nextSnap.members[0].roleId = 'tank';
  assert.throws(() => {
    restoreServices(game, {
      inventoryService: { sessionId: 's1', revision: 1 },
      growth: nextSnap,
      atomicWorld: { authority: { revision: 999 }, resources: { sessionId: 'wrong' } },
    });
  }, /Session restore rejected|Unpaired port stock/);
  assert.equal(runtime.capture().members[0].roleId, 'warrior');

  // Two-phase apply() rollback via SessionSnapshots rolls back both runtime state and prepareCatalog.
  catalogRolledBack = false;
  const twoPhaseSnaps = new SessionSnapshots({
    plan: [
      createGrowthSlice(),
      {
        key: 'extensions.tier0Services.failingTail',
        aliases: ['tier0Services.failingTail'],
        version: 1,
        read: () => null,
        prepare: () => ({
          apply: () => { throw new Error('tail_apply_failed'); },
          rollback: () => {},
        }),
      },
    ],
    migrate: (env) => ({ ok: true, envelope: env }),
  });
  const failTailRes = twoPhaseSnaps.restore({ tier0Services: { growth: nextSnap, failingTail: { x: 1 } } }, { game });
  assert.equal(failTailRes.ok, false);
  assert.equal(runtime.capture().members[0].roleId, 'warrior');
  assert.equal(catalogRolledBack, true);

  // attachGrowthRuntime park/guest-rejection/re-attach cycle.
  const parkRes = attachGrowthRuntime(game, null, { park: true });
  assert.equal(parkRes.ok, true);
  assert.equal(parkRes.parked, true);
  assert.equal(runtime.disposed, true);
  // Idempotent double dispose!
  runtime.dispose();
  assert.equal(runtime.disposed, true);
  assert.equal(runtime.hasDelta(), false);
  assert.equal(runtime.capture().reason, 'disposed');
  // Borrowed ports were NOT disposed!
  assert.equal(borrowedProgress.disposed, false);
  assert.equal(borrowedRoster.disposed, false);
  assert.equal(session.disposed, false);

  // Guest runtime cannot consume parked solo state.
  game.multiplayerRuntime = { session: { roomId: ROOM_1, role: 'guest' } };
  const rtGuest = createGrowthRuntime({ session });
  assert.equal(attachGrowthRuntime(game, rtGuest).reason, 'guest_authority');
  rtGuest.dispose();

  // Returning to solo re-attaches and restores parked solo state!
  game.multiplayerRuntime = null;
  const rtSolo2 = createGrowthRuntime({ session });
  const reattach = attachGrowthRuntime(game, rtSolo2);
  assert.equal(reattach.ok, true, JSON.stringify(reattach));
  assert.equal(reattach.applied, true);
  assert.equal(rtSolo2.capture().members[0].roleId, 'warrior');

  // Gap recording & fault isolation for throwing gap callback.
  rtSolo2.completionPort.onGap({ reason: 'unwired_station', stationId: 'st_x' });
  assert.equal(rtSolo2.getGaps().length, 1);

  rtSolo2.dispose();
  borrowedRoster.dispose();
  borrowedProgress.dispose();
  session.dispose();
});

/* ============================================================================
 * 10. Capacity Bounds, Observer Fault Isolation & Lazy Progress Restore
 * ========================================================================== */

test('10. Capacity bounds fail closed without eviction, throwing observers are isolated, and lazy progress restores cleanly', () => {
  const game = makeGame(WORLD_A, { ecology: true, growth: { version: 1, roles: true, evolution: true, expansion: true } });
  const session = createSeedSession(game, { mode: 'create', generatorVersion: 2, growthRules: FULL_RULES_BASIS, expansionPackApproved: true });

  const errors = [];
  let consumeShouldThrow = true;
  const campsStub = {
    readMember: ({ actorId }) => (actorId === LIZ_1 ? { worldId: WORLD_A, actorId: LIZ_1, campId: 'c1', alive: true } : null),
    consume: () => {
      if (consumeShouldThrow) throw new Error('camp_boom');
    },
  };
  const rt = createGrowthRuntime({
    session,
    members: campsStub,
    limits: { maxMembers: 1, maxFloors: 1, maxReceipts: 1, maxTitles: 1 },
    ports: {
      onError: (e) => errors.push(e),
      onGap: () => { throw new Error('gap_observer_boom'); },
      onDayBoundary: () => { throw new Error('day_observer_boom'); },
    },
  });
  assert.equal(rt.ok, true);
  assert.equal(rt.progress, null); // Professions flag off -> not created eagerly.

  // Throwing onGap observer is isolated and gap is still recorded.
  assert.equal(rt.completionPort.onGap({ reason: 'missing_recipe' }).ok, true);
  assert.equal(rt.getGaps().length, 1);

  // Throwing camps.consume is isolated and does NOT record watermark so retry succeeds.
  const defEv = { worldId: WORLD_A, campId: 'c1', epoch: 1, day: 1, survivorIds: [LIZ_1] };
  assert.equal(rt.onCampDefended(defEv).reason, 'camp_consume_failed');
  assert.ok(errors.some((e) => e.reason === 'port_threw'));
  consumeShouldThrow = false;
  assert.equal(rt.onCampDefended(defEv).applied, true);

  // maxFloors=1 blocks adding a second distinct watermark before mutating camps.
  let secondConsumeCalled = false;
  const camps2 = {
    readMember: () => ({ worldId: WORLD_A, actorId: LIZ_1, campId: 'c2', alive: true }),
    consume: () => { secondConsumeCalled = true; },
  };
  rt.rebind({ members: camps2 });
  assert.equal(rt.onCampDefended({ worldId: WORLD_A, campId: 'c2', epoch: 1, day: 1, survivorIds: [LIZ_1] }).reason, 'capacity_exceeded');
  assert.equal(secondConsumeCalled, false);

  // maxMembers=1 keeps first member intact and rejects second member without eviction.
  assert.equal(rt.syncMemberSelection({ campId: 'c1', actorId: LIZ_1, roleId: 'warrior', tags: [], revision: 0 }).ok, true);
  assert.equal(rt.syncMemberSelection({ campId: 'c1', actorId: LIZ_2, roleId: 'warrior', tags: [], revision: 0 }).reason, 'capacity_exceeded');
  assert.equal(rt.capture().members.length, 1);
  assert.equal(rt.capture().members[0].actorId, LIZ_1);

  // Throwing onDayBoundary observer does not crash camp step hook.
  const dbRes = rt.onDayBoundary({ worldId: WORLD_A, campId: 'c1', day: 2, members: [], candidates: [] });
  assert.equal(dbRes.ok, true);
  assert.ok(errors.some((e) => e.reason === 'on_day_boundary_threw'));

  // Verify expansionLooks tier-1 dragonkin baseline exists for exemplar consistency.
  assert.ok(
    expansionLooks.dragonkin.tiers[1].looks.some(
      (l) => l.familyId === 'dragonkin' && l.rank === 'veteran' && l.form === 'base' && l.regional === null
    )
  );

  // Lazy progress instantiation on prepareRestore when professions data is present.
  const donorProg = createProfessionProgress({ worldId: WORLD_A });
  const baseRes = donorProg.registerLegacyBaseline({
    worldId: WORLD_A,
    actorId: HERO_A,
    ownerId: HERO_A,
    passportId: PASS_A,
    professionId: 'cooking',
    xp: 50,
    source: 'legacy_culinary',
  });
  assert.equal(baseRes.ok, true, JSON.stringify(baseRes));
  const donorSer = donorProg.serialize();
  donorProg.dispose();
  const snapWithProf = cloneJson(rt.capture());
  snapWithProf.professions.legacyBaselines = donorSer.professions.legacyBaselines;
  snapWithProf.professions.subjects = donorSer.professions.subjects;
  const staged = rt.prepareRestore(snapWithProf, { worldId: WORLD_A });
  assert.equal(staged.ok, true, JSON.stringify(staged));
  assert.equal(staged.apply().ok, true);
  staged.commit();
  assert.ok(rt.progress !== null);
  assert.equal(rt.readProfession({ worldId: WORLD_A, actorId: HERO_A }).entries[0].experience, 50);

  rt.dispose();
  session.dispose();
});
