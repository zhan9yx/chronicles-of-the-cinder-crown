#!/usr/bin/env node
/**
 * @file scripts/export/record-golden-traces.mjs
 * Session 0 M0-2 Golden Trace Oracle recorder.
 *
 * Headless, deterministic recorder (zero wall-clock APIs, zero RNG, zero 3D renderer)
 * that executes real repository pure-logic modules and writes canonical JSON
 * fixtures for Rust `seed_core` parity replay.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  createActorId,
  createInstanceId,
  createPassportId,
  createPeerId,
  createProfileId,
  createRoomId,
  createWorldId,
} from '../../src/core/IdentityIds.js';
import { compileEvolution } from '../../src/ai/ecology/EvolutionRules.js';
import { families } from '../../src/ai/ecology/FamilyCatalog.js';
import { createRolePolicy } from '../../src/ai/ecology/RolePolicy.js';
import { activityMatrix } from '../../src/ai/ecology/families/ActivityMatrix.js';
import { expansionLooks } from '../../src/ai/ecology/families/ExpansionLooks.js';
import { createProfessionRoster } from '../../src/app/ProfessionRoster.js';
import { createResidentTradePort } from '../../src/app/ResidentTradePort.js';
import { createEventBus } from '../../src/core/EventBus.js';
import {
  actionAliases,
  actionNames,
  actionsFor,
} from '../../src/core/creature_motion/CreatureActions.js';
import { creatureVocabulary } from '../../src/core/creature_motion/CreatureVocabulary.js';
import {
  activeMealTemperature,
  mealThermalProfile,
  sampleMealTemperature,
  startMealTemperature,
} from '../../src/domain/dining/ThermalStatus.js';
import {
  commitServing,
  recordServing,
  restoreServings,
  servingKey,
  validServingCommand,
} from '../../src/domain/dining/ServingTransfer.js';
import { readMealBinding } from '../../src/domain/dining/MealBinding.js';
import { createEconomyLedger } from '../../src/domain/economy/EconomyLedger.js';
import { createTransactionCoordinator } from '../../src/domain/economy/TransactionCoordinator.js';
import { createInventoryService } from '../../src/domain/inventory/InventoryService.js';
import { professionCatalog } from '../../src/domain/professions/ProfessionCatalog.js';
import { createProfessionProgress } from '../../src/domain/professions/ProfessionProgress.js';
import { createResidentProfessions } from '../../src/domain/professions/ResidentProfessions.js';
import { createEvolutionTransaction } from '../../src/domain/world/EvolutionTransaction.js';
import { compileStatuses } from '../../src/domain/world/StatusEffects.js';
import { SpatialDomainId } from '../../src/physics/SurfaceTypes.js';
import { WorldClock } from '../../src/time/WorldClock.js';
import {
  RESIDENT_FEATURE,
  readResidentIntent,
  readResidentPage,
} from '../../src/network/routes/ResidentProtocol.js';
import { createResidentStream } from '../../src/network/routes/ResidentStream.js';
import {
  validateWarfrontRegionPort,
} from '../../src/domain/worldevents/WarfrontTransaction.js';
import { WarfrontAndCalamityDirector } from '../../src/domain/worldevents/WarfrontAndCalamityDirector.js';
import { RegionDeltaStore } from '../../src/world/regions/RegionDeltaStore.js';
import { createWarfrontRegionPort } from '../../src/world/regions/WarfrontRegionPort.js';
import {
  DETAIL_REGRESSION_SCHEMA_VERSION,
  compareDetail,
} from '../engineering/lib/detail-regression.mjs';

export const BASELINE_SHA = '9be5610e20ac4fd4dc69bfbba74590eb731916d0';
export const GOLDEN_SCHEMA_VERSION = '1.0';
export const GOLDEN_MODULE_SOURCES = Object.freeze({
  resident_protocol: 'src/network/routes/ResidentProtocol.js',
  launch_policy: 'src/app/WorldLaunchPolicy.js',
  resident_stream: 'src/network/routes/ResidentStream.js',
  warfront_boundary: 'src/domain/worldevents/WarfrontAndCalamityDirector.js',
  detail_regression: 'scripts/engineering/lib/detail-regression.mjs',
  fluid_container_ref: 'native:fluid_container_ref',
  evolution_and_roles: 'src/ai/ecology/EvolutionRules.js',
  profession_roster: 'src/app/ProfessionRoster.js',
  resident_trade_port: 'src/app/ResidentTradePort.js',
  resident_party_port: 'src/app/ResidentPartyPort.js',
  status_and_dining: 'src/domain/world/StatusEffects.js',
  creature_activity_matrix: 'src/ai/ecology/families/ActivityMatrix.js',
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const DEFAULT_OUT_DIR = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'golden');

function compareCodePoint(a, b) {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

function canonicalizeValue(value) {
  if (value === null || typeof value === 'boolean' || typeof value === 'string') {
    return value;
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return null;
    return Object.is(value, -0) || value === 0 ? 0 : value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => canonicalizeValue(item));
  }
  if (typeof value === 'object') {
    const out = {};
    const keys = Object.keys(value).sort(compareCodePoint);
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      if (value[k] === undefined) continue;
      out[k] = canonicalizeValue(value[k]);
    }
    return out;
  }
  return null;
}

function serializeCanonicalJson(value) {
  return `${JSON.stringify(canonicalizeValue(value), null, 2)}\n`;
}

function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function normalizeErrorReason(err) {
  const code = err && typeof err.code === 'string' ? err.code : 'ERR_IMPORT_FAILED';
  const rawMessage = err && typeof err.message === 'string' ? err.message : String(err);
  const repoPrefix = `${REPO_ROOT}${path.sep}`;
  const normalized = rawMessage.split(repoPrefix).join('').replace(/\\/g, '/').trim();
  return `${code}: ${normalized}`;
}

function containsKeyRecursive(value, targetKey) {
  if (value === null || typeof value !== 'object') return false;
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      if (containsKeyRecursive(value[i], targetKey)) return true;
    }
    return false;
  }
  const keys = Object.keys(value);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (k === targetKey) return true;
    if (containsKeyRecursive(value[k], targetKey)) return true;
  }
  return false;
}

function recordResidentProtocolFixture() {
  const worldA = createWorldId({ deterministicSeed: 'golden_rp_world_alpha' });
  const worldB = createWorldId({ deterministicSeed: 'golden_rp_world_beta' });
  const roomA = createRoomId({ deterministicSeed: 'golden_rp_room_alpha' });
  const actorNpc = createActorId({ deterministicSeed: 'golden_rp_npc_actor' });
  const instId = createInstanceId({ deterministicSeed: 'golden_rp_sword_inst' });
  const epoch = 'epoch_golden_rp_0001';

  const makeScope = (overrides = {}) => ({
    worldId: worldA,
    roomId: roomA,
    epoch,
    regionKey: {
      worldId: worldA,
      domainId: 0,
      floorId: 0,
      regionId: 'market_square',
    },
    ...overrides,
  });

  const makeRow = (npcId, overrides = {}) => ({
    npcId,
    status: 'active',
    position: { x: 1.5, y: 0, z: -2.25 },
    actions: ['talk', 'trade'],
    revision: 3,
    ...overrides,
  });

  const cases = [];

  const recordIntent = (caseId, rawIntent) => {
    const res = readResidentIntent(rawIntent);
    cases.push({
      caseId,
      input: {
        fn: 'readResidentIntent',
        feature: RESIDENT_FEATURE,
        payload: rawIntent,
      },
      expected: res,
    });
  };

  const recordPage = (caseId, rawPage, options = undefined) => {
    const res = options === undefined ? readResidentPage(rawPage) : readResidentPage(rawPage, options);
    cases.push({
      caseId,
      input: options === undefined
        ? { fn: 'readResidentPage', payload: rawPage }
        : { fn: 'readResidentPage', payload: rawPage, options },
      expected: res,
    });
  };

  recordIntent('intent_talk_basic_accept', {
    v: 1,
    npcId: 'npc_baker',
    verb: 'talk',
    expectedRevision: 0,
  });

  recordIntent('intent_talk_option_accept', {
    v: 1,
    npcId: actorNpc,
    verb: 'talk',
    expectedRevision: 12,
    optionId: 'prof_hint:smithing',
  });

  recordIntent('intent_trade_quote_accept', {
    v: 1,
    npcId: 'npc_baker',
    verb: 'trade',
    expectedRevision: 3,
    action: 'quote',
    itemId: 'camp_tent_small',
    side: 'buy',
    quantity: 5,
  });

  recordIntent('intent_trade_accept_accept', {
    v: 1,
    npcId: 'npc_baker',
    verb: 'trade',
    expectedRevision: 3,
    action: 'accept',
    quoteId: `quote/${worldA}/npc_baker/7`,
  });

  recordIntent('intent_reject_forbidden_identity', {
    v: 1,
    npcId: 'npc_baker',
    verb: 'talk',
    expectedRevision: 1,
    passportId: 'pass_forged_01',
  });

  recordIntent('intent_reject_forbidden_settlement', {
    v: 1,
    npcId: 'npc_baker',
    verb: 'trade',
    expectedRevision: 1,
    action: 'quote',
    itemId: 'iron_sword',
    side: 'buy',
    quantity: 1,
    priceCp: 25,
  });

  recordIntent('intent_reject_unsupported_version', {
    v: 2,
    npcId: 'npc_baker',
    verb: 'talk',
    expectedRevision: 0,
  });

  recordIntent('intent_reject_instance_quantity_gt_1', {
    v: 1,
    npcId: 'npc_baker',
    verb: 'trade',
    expectedRevision: 2,
    action: 'quote',
    itemId: 'iron_sword',
    instanceId: instId,
    side: 'sell',
    quantity: 2,
  });

  recordPage('page_snapshot_accept', {
    v: 1,
    scope: makeScope(),
    kind: 'snapshot',
    base: 5,
    revision: 5,
    tick: 120,
    rows: [
      makeRow('npc_baker'),
      makeRow('npc_smith', { actions: ['fight', 'recruit', 'talk'] }),
    ],
    removed: [],
  });

  recordPage('page_delta_accept', {
    v: 1,
    scope: makeScope(),
    kind: 'delta',
    base: 5,
    revision: 6,
    tick: 121,
    rows: [makeRow('npc_baker', { revision: 4 })],
    removed: ['npc_guard'],
  });

  recordPage('page_reject_private_row_field', {
    v: 1,
    scope: makeScope(),
    kind: 'snapshot',
    base: 1,
    revision: 1,
    tick: 10,
    rows: [makeRow('npc_baker', { affinity: 80 })],
    removed: [],
  });

  recordPage('page_reject_cross_world_region', {
    v: 1,
    scope: makeScope({
      regionKey: {
        worldId: worldB,
        domainId: 0,
        floorId: 0,
        regionId: 'market_square',
      },
    }),
    kind: 'snapshot',
    base: 1,
    revision: 1,
    tick: 10,
    rows: [makeRow('npc_baker')],
    removed: [],
  });

  recordPage('page_reject_unsorted_actions', {
    v: 1,
    scope: makeScope(),
    kind: 'snapshot',
    base: 1,
    revision: 1,
    tick: 10,
    rows: [makeRow('npc_baker', { actions: ['trade', 'talk'] })],
    removed: [],
  });

  return {
    module: 'resident_protocol',
    baselineSha: BASELINE_SHA,
    status: 'recorded',
    cases,
  };
}

async function recordLaunchPolicyFixture() {
  const policyPath = path.join(REPO_ROOT, 'src', 'app', 'WorldLaunchPolicy.js');
  let mod;
  try {
    mod = await import(pathToFileURL(policyPath).href);
  } catch (err) {
    return {
      module: 'launch_policy',
      baselineSha: BASELINE_SHA,
      status: 'skipped',
      skipReason: normalizeErrorReason(err),
      cases: [],
    };
  }

  const { resolveWorldLaunch } = mod;
  const worldA = createWorldId({ deterministicSeed: 'golden_lp_world_alpha' });
  const roomA = createRoomId({ deterministicSeed: 'golden_lp_room_alpha' });

  const newInput = {
    mode: 'new',
    requested: { worldId: worldA },
    capabilities: {},
  };
  const restoreMissingInput = {
    mode: 'restore',
    saved: null,
    requested: {},
    capabilities: {},
  };
  const roomUnadmittedInput = {
    mode: 'room',
    requested: {
      room: {
        worldId: worldA,
        roomId: roomA,
        epoch: 'epoch_lp_1',
        role: 'guest',
        action: 'join',
      },
    },
    capabilities: {},
  };

  return {
    module: 'launch_policy',
    baselineSha: BASELINE_SHA,
    status: 'recorded',
    cases: [
      { caseId: 'launch_new_default', input: newInput, expected: resolveWorldLaunch(newInput) },
      { caseId: 'launch_restore_missing_saved', input: restoreMissingInput, expected: resolveWorldLaunch(restoreMissingInput) },
      { caseId: 'launch_room_unadmitted_reject', input: roomUnadmittedInput, expected: resolveWorldLaunch(roomUnadmittedInput) },
    ],
  };
}

function recordResidentStreamFixture() {
  const worldA = createWorldId({ deterministicSeed: 'golden_rs_world_alpha' });
  const roomA = createRoomId({ deterministicSeed: 'golden_rs_room_alpha' });
  const peerA = createPeerId({ deterministicSeed: 'golden_rs_peer_alpha' });
  const epoch1 = 'epoch_golden_rs_0001';

  const makeScope = () => ({
    worldId: worldA,
    roomId: roomA,
    epoch: epoch1,
    regionKey: {
      worldId: worldA,
      domainId: 0,
      floorId: 0,
      regionId: 'market_square',
    },
  });

  const makeRow = (npcId, overrides = {}) => ({
    npcId,
    status: 'active',
    position: { x: 1.5, y: 0, z: -2.25 },
    actions: ['talk', 'trade'],
    revision: 1,
    ...overrides,
  });

  const cases = [];

  // Case 1: publish and initial snapshot page + guest apply
  {
    const scope = makeScope();
    const host = createResidentStream({ scope });
    const guest = createResidentStream({ scope });
    const rowsTick10 = [
      makeRow('npc_baker', { revision: 1 }),
      makeRow('npc_smith', { position: { x: 4, y: 0, z: 2 }, actions: ['fight', 'talk'], revision: 1 }),
    ];
    const pub1 = host.publish(10, rowsTick10);
    const page1 = host.page(peerA, null);
    const apply1 = guest.apply(page1.page);
    const guestState = guest.state();

    cases.push({
      caseId: 'publish_and_initial_snapshot_page',
      input: {
        scope,
        peerId: peerA,
        publish: { tick: 10, rows: rowsTick10 },
        cursor: null,
      },
      expected: {
        publish: { ok: pub1.ok, changed: pub1.changed, revision: pub1.revision, tick: pub1.tick, digest: pub1.digest },
        page: {
          ok: page1.ok,
          hasMore: page1.hasMore,
          flags: page1.flags,
          kind: page1.page.kind,
          base: page1.page.base,
          revision: page1.page.revision,
          rowIds: page1.page.rows.map((r) => r.npcId),
          removed: page1.page.removed,
          digest: page1.page.digest,
        },
        apply: { ok: apply1.ok, revision: apply1.revision, flags: apply1.flags },
        guestState: {
          ready: guestState.ready,
          revision: guestState.revision,
          count: guestState.count,
          digest: guestState.digest,
        },
      },
    });
  }

  // Case 2: delta pagination and apply
  {
    const scope = makeScope();
    const host = createResidentStream({ scope });
    const guest = createResidentStream({ scope });
    const rows1 = [makeRow('npc_baker', { revision: 1 })];
    const rows2 = [
      makeRow('npc_baker', { position: { x: 2.5, y: 0, z: -2.25 }, revision: 2 }),
      makeRow('npc_herbalist', { position: { x: -3, y: 0, z: 5 }, actions: ['talk'], revision: 1 }),
    ];
    host.publish(10, rows1);
    const snap = host.page(peerA, null);
    guest.apply(snap.page);

    const pub2 = host.publish(11, rows2);
    const delta = host.page(peerA, snap.nextCursor);
    const apply2 = guest.apply(delta.page);
    const guestState = guest.state();

    cases.push({
      caseId: 'delta_pagination_and_apply',
      input: {
        scope,
        peerId: peerA,
        step1Rows: rows1,
        step2Rows: rows2,
        cursor: snap.nextCursor,
      },
      expected: {
        publish: { ok: pub2.ok, changed: pub2.changed, revision: pub2.revision, tick: pub2.tick, digest: pub2.digest },
        page: {
          ok: delta.ok,
          hasMore: delta.hasMore,
          flags: delta.flags,
          kind: delta.page.kind,
          base: delta.page.base,
          revision: delta.page.revision,
          rowIds: delta.page.rows.map((r) => r.npcId),
          removed: delta.page.removed,
          digest: delta.page.digest,
        },
        apply: { ok: apply2.ok, revision: apply2.revision, flags: apply2.flags },
        guestState: {
          ready: guestState.ready,
          revision: guestState.revision,
          count: guestState.count,
          digest: guestState.digest,
        },
      },
    });
  }

  // Case 3: lost page / sequence gap detection
  {
    const scope = makeScope();
    const host = createResidentStream({ scope });
    const guest = createResidentStream({ scope });
    host.publish(10, [makeRow('npc_baker', { revision: 1 })]);
    const p1 = host.page(peerA, null);
    guest.apply(p1.page);

    host.publish(11, [makeRow('npc_baker', { position: { x: 2, y: 0, z: 0 }, revision: 2 })]);
    const p2 = host.page(peerA, p1.nextCursor);

    host.publish(12, [makeRow('npc_baker', { position: { x: 3, y: 0, z: 0 }, revision: 3 })]);
    const p3 = host.page(peerA, p2.nextCursor);

    // Guest misses p2 and receives p3 directly.
    const gapApply = guest.apply(p3.page);
    const guestAfterGap = guest.state();

    cases.push({
      caseId: 'lost_page_gap_detection',
      input: {
        scope,
        peerId: peerA,
        guestCommittedRevision: 1,
        receivedPageBase: p3.page.base,
        receivedPageRevision: p3.page.revision,
      },
      expected: {
        apply: {
          ok: gapApply.ok,
          reason: gapApply.reason,
          flags: gapApply.flags,
        },
        guestStateUnchanged: {
          revision: guestAfterGap.revision,
          needsSnapshot: guestAfterGap.needsSnapshot,
          count: guestAfterGap.count,
        },
      },
    });
  }

  // Case 4: reconnect snapshot after pruned history
  {
    const scope = makeScope();
    const host = createResidentStream({ scope, limits: { maxHistory: 2 } });
    const guest = createResidentStream({ scope });
    host.publish(10, [makeRow('npc_baker', { revision: 1 })]);
    const p1 = host.page(peerA, null);
    guest.apply(p1.page);
    const staleCursor = p1.nextCursor;

    host.publish(11, [makeRow('npc_baker', { position: { x: 2, y: 0, z: 0 }, revision: 2 })]);
    host.publish(12, [makeRow('npc_baker', { position: { x: 3, y: 0, z: 0 }, revision: 3 })]);
    host.publish(13, [makeRow('npc_baker', { position: { x: 4, y: 0, z: 0 }, revision: 4 })]);
    host.publish(14, [makeRow('npc_baker', { position: { x: 5, y: 0, z: 0 }, revision: 5 })]);

    const reconnectPage = host.page(peerA, staleCursor);
    const applyReconnect = guest.apply(reconnectPage.page);
    const guestAfter = guest.state();

    cases.push({
      caseId: 'reconnect_snapshot_after_pruned_history',
      input: {
        scope,
        peerId: peerA,
        limits: { maxHistory: 2 },
        staleCursor,
        hostLatestRevision: 5,
      },
      expected: {
        page: {
          ok: reconnectPage.ok,
          kind: reconnectPage.page.kind,
          base: reconnectPage.page.base,
          revision: reconnectPage.page.revision,
          flags: reconnectPage.flags,
          digest: reconnectPage.page.digest,
        },
        apply: {
          ok: applyReconnect.ok,
          revision: applyReconnect.revision,
          flags: applyReconnect.flags,
        },
        guestState: {
          ready: guestAfter.ready,
          revision: guestAfter.revision,
          count: guestAfter.count,
          digest: guestAfter.digest,
        },
      },
    });
  }

  // Case 5: tombstone removal and permanent death resurrection guard
  {
    const scope = makeScope();
    const host = createResidentStream({ scope });
    const guest = createResidentStream({ scope });
    host.publish(10, [
      makeRow('npc_baker', { revision: 1 }),
      makeRow('npc_guard', { position: { x: 6, y: 0, z: 1 }, revision: 1 }),
    ]);
    const p1 = host.page(peerA, null);
    guest.apply(p1.page);

    host.publish(11, [
      makeRow('npc_baker', { revision: 1 }),
      makeRow('npc_guard', { status: 'dead', actions: [], position: { x: 6, y: 0, z: 1 }, revision: 2 }),
    ]);
    const p2 = host.page(peerA, p1.nextCursor);
    guest.apply(p2.page);

    host.publish(12, [makeRow('npc_baker', { revision: 1 })]);
    const p3 = host.page(peerA, p2.nextCursor);
    const applyTombstone = guest.apply(p3.page);

    // Attempt to resurrect permanently dead resident must be rejected.
    const resurrectRes = host.publish(13, [
      makeRow('npc_baker', { revision: 1 }),
      makeRow('npc_guard', { status: 'active', position: { x: 6, y: 0, z: 1 }, revision: 3 }),
    ]);

    cases.push({
      caseId: 'tombstone_removal_and_resurrection_guard',
      input: {
        scope,
        peerId: peerA,
        removedNpcId: 'npc_guard',
        attemptedResurrectionStatus: 'active',
      },
      expected: {
        tombstonePage: {
          ok: p3.ok,
          kind: p3.page.kind,
          removed: p3.page.removed,
          flags: p3.flags,
        },
        applyTombstone: {
          ok: applyTombstone.ok,
          revision: applyTombstone.revision,
          flags: applyTombstone.flags,
          remainingCount: guest.state().count,
        },
        resurrectionRejected: {
          ok: resurrectRes.ok,
          reason: resurrectRes.reason,
        },
      },
    });
  }

  // Case 6: tampered page digest rejection leaves guest state untouched
  {
    const scope = makeScope();
    const host = createResidentStream({ scope });
    const guest = createResidentStream({ scope });
    host.publish(10, [makeRow('npc_baker', { revision: 1 })]);
    const p1 = host.page(peerA, null);
    guest.apply(p1.page);
    const beforeState = guest.state();

    host.publish(11, [makeRow('npc_baker', { position: { x: 2.5, y: 0, z: -2.25 }, revision: 2 })]);
    const p2 = host.page(peerA, p1.nextCursor);
    const tampered = JSON.parse(JSON.stringify(p2.page));
    tampered.rows[0].position.x = 999.0;

    const tamperApply = guest.apply(tampered);
    const afterState = guest.state();

    cases.push({
      caseId: 'tampered_page_digest_rejection',
      input: {
        scope,
        originalPositionX: p2.page.rows[0].position.x,
        tamperedPositionX: 999.0,
        claimedDigest: tampered.digest,
      },
      expected: {
        apply: {
          ok: tamperApply.ok,
          reason: tamperApply.reason,
        },
        statePreserved: {
          revisionBefore: beforeState.revision,
          revisionAfter: afterState.revision,
          digestPreserved: beforeState.digest === afterState.digest,
        },
      },
    });
  }

  return {
    module: 'resident_stream',
    baselineSha: BASELINE_SHA,
    status: 'recorded',
    cases,
  };
}

function recordWarfrontBoundaryFixture() {
  const worldA = createWorldId({ deterministicSeed: 'golden_wf_world_alpha' });
  const worldB = createWorldId({ deterministicSeed: 'golden_wf_world_beta' });
  const actorA = createActorId({ deterministicSeed: 'golden_wf_actor_alpha' });
  const passA = createPassportId({ deterministicSeed: 'golden_wf_pass_alpha' });
  const regionId = 'reg_ash_crossing';
  const regionKey = { worldId: worldA, domainId: 0, floorId: 0, regionId };
  const missingRegionKey = { worldId: worldA, domainId: 0, floorId: 0, regionId: 'reg_missing_outpost' };

  const store = new RegionDeltaStore({ worldId: worldA, nowMs: () => 5000 });
  const port = createWarfrontRegionPort({ store, worldId: worldA, domainId: 0, floorId: 0 });
  const director = new WarfrontAndCalamityDirector({
    worldId: worldA,
    regionPort: port,
    requireRegionPort: true,
  });

  const cases = [];

  // Case 1: validateWarfrontRegionPort accept
  const validPortRes = validateWarfrontRegionPort(port, {
    worldId: worldA,
    domainId: 0,
    floorId: 0,
  });
  cases.push({
    caseId: 'validate_region_port_accept',
    input: {
      portWorldId: worldA,
      expected: { worldId: worldA, domainId: 0, floorId: 0 },
    },
    expected: {
      ok: validPortRes.ok,
      worldId: validPortRes.worldId,
      domainId: validPortRes.domainId,
      floorId: validPortRes.floorId,
    },
  });

  // Case 2: validateWarfrontRegionPort cross-world reject
  const crossWorldRes = validateWarfrontRegionPort(port, { worldId: worldB });
  cases.push({
    caseId: 'validate_region_port_reject_cross_world',
    input: {
      portWorldId: worldA,
      expected: { worldId: worldB },
    },
    expected: crossWorldRes,
  });

  // Case 3: start + contribute public operations contain zero passportId
  const startParams = {
    regionId,
    campaignId: 'camp_ash',
    actorId: actorA,
    passportId: passA,
    gameDay: 1,
    commandId: 'cmd_golden_start_1',
  };
  const startRes = director.startCampaignEvent(startParams);

  const contribParams = {
    campaignId: 'camp_ash',
    actorId: actorA,
    passportId: passA,
    supplyKind: 'hot_porridge',
    quantity: 1,
    gameDay: 2,
    commandId: 'cmd_golden_relief_1',
  };
  const contribRes = director.contributeReliefOrRebuild(contribParams);
  const regionRead = port.read(regionId);

  const publicDeltaHasPassport =
    containsKeyRecursive(startRes.deltaPatch, 'passportId') ||
    containsKeyRecursive(contribRes.deltaPatch, 'passportId') ||
    containsKeyRecursive(regionRead.snapshotData, 'passportId');

  cases.push({
    caseId: 'public_campaign_ops_zero_passport_id',
    input: {
      start: startParams,
      contribute: contribParams,
    },
    expected: {
      startOk: startRes.ok,
      contributeOk: contribRes.ok,
      regionRevision: regionRead.revision,
      regionEpoch: regionRead.epoch,
      regionStateHash: regionRead.stateHash,
      startOpCount: startRes.deltaPatch.operations.length,
      contributeOpCount: contribRes.deltaPatch.operations.length,
      hasPassportIdInPublicOps: publicDeltaHasPassport,
      hasActorIdInSnapshot: containsKeyRecursive(regionRead.snapshotData, 'actorId'),
    },
  });

  // Case 4: readContinuity exact anchor verified
  const validAnchor = {
    epoch: regionRead.epoch,
    revision: regionRead.revision,
    stateHash: regionRead.stateHash,
  };
  const contOk = store.readContinuity(regionKey, validAnchor);
  cases.push({
    caseId: 'read_continuity_exact_anchor_verified',
    input: {
      regionKey,
      anchor: validAnchor,
    },
    expected: contOk,
  });

  // Case 5: readContinuity hash mismatch rejected
  const badHashAnchor = {
    epoch: regionRead.epoch,
    revision: regionRead.revision,
    stateHash: 'rhash_v1_00000000000000000000000000000000',
  };
  const contBadHash = store.readContinuity(regionKey, badHashAnchor);
  cases.push({
    caseId: 'read_continuity_hash_mismatch_rejected',
    input: {
      regionKey,
      anchor: badHashAnchor,
    },
    expected: contBadHash,
  });

  // Case 6: readContinuity missing region rejected
  const missingAnchor = {
    epoch: 0,
    revision: 1,
    stateHash: 'rhash_v1_11111111111111111111111111111111',
  };
  const contMissing = store.readContinuity(missingRegionKey, missingAnchor);
  cases.push({
    caseId: 'read_continuity_missing_region_rejected',
    input: {
      regionKey: missingRegionKey,
      anchor: missingAnchor,
    },
    expected: contMissing,
  });

  // Case 7: guest authority mutation rejected
  const guestStartParams = {
    regionId: 'reg_north_watch',
    campaignId: 'camp_guest_forged',
    authority: 'guest',
    actorId: actorA,
    passportId: passA,
    gameDay: 3,
    commandId: 'cmd_golden_guest_1',
  };
  const guestStartRes = director.startCampaignEvent(guestStartParams);
  cases.push({
    caseId: 'guest_authority_mutation_rejected',
    input: guestStartParams,
    expected: {
      ok: guestStartRes.ok,
      code: guestStartRes.code,
      reason: guestStartRes.reason,
    },
  });

  return {
    module: 'warfront_boundary',
    baselineSha: BASELINE_SHA,
    status: 'recorded',
    cases,
  };
}

function recordDetailRegressionFixture() {
  const hashA = '1'.repeat(64);
  const hashB = '2'.repeat(64);
  const hashArt = 'a'.repeat(64);

  const makeRecord = (overrides = {}) => ({
    schemaVersion: DETAIL_REGRESSION_SCHEMA_VERSION,
    id: 'c3_stone_hall',
    lod: 0,
    measureVersion: 1,
    scale: 1,
    voxelSizeMeters: 0.0625,
    bounds: {
      min: { x: -5, y: 0, z: -4 },
      max: { x: 5, y: 8, z: 4 },
    },
    vertices: 100000,
    distinctColors: 2000,
    relief: { present: true, methods: ['wallFrame', 'archRing'] },
    paint: { present: true, presets: ['ashlar', 'timber'] },
    buildHash: hashA,
    ...overrides,
  });

  const cases = [];

  const recordCompare = (caseId, baseline, candidate, options = undefined) => {
    const res = options === undefined
      ? compareDetail(baseline, candidate)
      : compareDetail(baseline, candidate, options);
    cases.push({
      caseId,
      input: options === undefined
        ? { baseline, candidate }
        : { baseline, candidate, options },
      expected: {
        ok: res.ok,
        verdict: res.verdict,
        comparable: res.comparable,
        reason: res.reason,
        eligibleForReview: res.eligibleForReview ?? false,
        summary: res.summary,
        firstResult: res.results && res.results.length > 0
          ? {
              id: res.results[0].id,
              verdict: res.results[0].verdict,
              voxelDirection: res.results[0].evidence?.voxelSizeMeters?.direction ?? null,
              blockerCodes: (res.results[0].blockers || []).map((b) => b.code),
              regressionCodes: (res.results[0].regressions || []).map((r) => r.code),
            }
          : null,
      },
    });
  };

  const base = makeRecord();

  recordCompare('same_detail_00625_pass', base, makeRecord());

  recordCompare(
    'finer_voxel_00625_to_003125_pass',
    base,
    makeRecord({
      voxelSizeMeters: 0.03125,
      vertices: 140000,
      distinctColors: 2600,
      buildHash: hashB,
    })
  );

  recordCompare(
    'voxel_coarsening_00625_to_01_blocked',
    base,
    makeRecord({
      voxelSizeMeters: 0.1,
      buildHash: hashB,
    })
  );

  recordCompare(
    'vertex_drop_without_evidence_blocked',
    base,
    makeRecord({
      vertices: 85000,
      buildHash: hashB,
    })
  );

  recordCompare(
    'vertex_drop_with_equivalence_evidence_review_required',
    base,
    makeRecord({
      vertices: 85000,
      buildHash: hashB,
      equivalenceEvidence: {
        id: 'c3_stone_hall',
        lod: 0,
        measureVersion: 1,
        scale: 1,
        equivalentFineness: true,
        metrics: ['vertices'],
        kind: 'mesher_dedup_proof',
        artifactRef: 'evidence/c3_stone_hall_lod0_parity.json',
        artifactSha256: hashArt,
        beforeDigest: hashA,
        afterDigest: hashB,
        summary: 'Merged concealed internal coplanar faces with verified exterior parity.',
      },
    })
  );

  recordCompare(
    'global_exemption_forbidden_blocked',
    base,
    makeRecord(),
    { waiveAll: true }
  );

  return {
    module: 'detail_regression',
    baselineSha: BASELINE_SHA,
    status: 'recorded',
    cases,
  };
}

function simulateFluidContainerCase(input) {
  const containers = new Map();
  let totalInputMass = 0;

  for (let i = 0; i < input.containers.length; i += 1) {
    const c = input.containers[i];
    const initial = Math.max(0, c.initialLiters);
    containers.set(c.id, {
      id: c.id,
      capacityLiters: c.capacityLiters,
      liquidLiters: initial,
      frozenLiters: 0,
      tempC: 15.0,
    });
    totalInputMass += initial;
  }

  let overflowLiters = 0;
  let drainedLiters = 0;
  let evaporatedLiters = 0;

  for (let i = 0; i < input.steps.length; i += 1) {
    const step = input.steps[i];
    if (step.op === 'fill') {
      const dst = containers.get(step.target);
      const add = Math.max(0, step.liters);
      totalInputMass += add;
      const freeSpace = Math.max(0, dst.capacityLiters - (dst.liquidLiters + dst.frozenLiters));
      const accepted = Math.min(add, freeSpace);
      dst.liquidLiters += accepted;
      overflowLiters += add - accepted;
      if (typeof step.tempC === 'number') {
        dst.tempC = step.tempC;
      }
    } else if (step.op === 'pour') {
      const src = containers.get(step.from);
      const dst = containers.get(step.to);
      const requested = Math.max(0, step.liters);
      const moved = Math.min(requested, src.liquidLiters);
      src.liquidLiters -= moved;
      const freeSpace = Math.max(0, dst.capacityLiters - (dst.liquidLiters + dst.frozenLiters));
      const accepted = Math.min(moved, freeSpace);
      dst.liquidLiters += accepted;
      overflowLiters += moved - accepted;
    } else if (step.op === 'drain') {
      const target = containers.get(step.target);
      const requested = Math.max(0, step.liters);
      const actual = Math.min(requested, target.liquidLiters);
      target.liquidLiters -= actual;
      drainedLiters += actual;
    } else if (step.op === 'evaporate') {
      const target = containers.get(step.target);
      const requested = Math.max(0, step.liters);
      const actual = Math.min(requested, target.liquidLiters);
      target.liquidLiters -= actual;
      evaporatedLiters += actual;
    } else if (step.op === 'freeze') {
      const target = containers.get(step.target);
      target.tempC = step.tempC;
      if (step.tempC <= 0.0 && target.liquidLiters > 0) {
        target.frozenLiters += target.liquidLiters;
        target.liquidLiters = 0;
      }
    } else if (step.op === 'thaw') {
      const target = containers.get(step.target);
      target.tempC = step.tempC;
      if (step.tempC > 0.0 && target.frozenLiters > 0) {
        target.liquidLiters += target.frozenLiters;
        target.frozenLiters = 0;
      }
    }
  }

  const finalVolumes = {};
  let totalFinalLiquid = 0;
  let totalFinalFrozen = 0;
  for (const [id, c] of containers.entries()) {
    finalVolumes[id] = c.liquidLiters;
    totalFinalLiquid += c.liquidLiters;
    totalFinalFrozen += c.frozenLiters;
  }

  const totalAccounted =
    totalFinalLiquid + totalFinalFrozen + overflowLiters + drainedLiters + evaporatedLiters;
  const massConservationError = Math.abs(totalInputMass - totalAccounted);

  return {
    finalVolumes,
    overflowLiters,
    drainedLiters,
    evaporatedLiters,
    frozenLiters: totalFinalFrozen,
    massConservationError,
  };
}

function recordFluidContainerRefFixture() {
  const scoopPourSteps = [
    { op: 'fill', target: 'bucket', kind: 'Water', liters: 10.0, tempC: 15.0 },
    { op: 'pour', from: 'bucket', to: 'trough', liters: 10.0 },
  ];
  for (let i = 0; i < 5; i += 1) {
    scoopPourSteps.push({ op: 'fill', target: 'bucket', kind: 'Water', liters: 10.0, tempC: 15.0 });
    scoopPourSteps.push({ op: 'pour', from: 'bucket', to: 'trough', liters: 10.0 });
  }
  scoopPourSteps.push({ op: 'fill', target: 'bucket', kind: 'Water', liters: 5.0, tempC: 15.0 });
  scoopPourSteps.push({ op: 'pour', from: 'bucket', to: 'trough', liters: 5.0 });

  const rawCases = [
    {
      caseId: 'scoop_pour_and_overflow',
      input: {
        containers: [
          { id: 'bucket', capacityLiters: 12.0, initialLiters: 0.0 },
          { id: 'trough', capacityLiters: 60.0, initialLiters: 0.0 },
        ],
        steps: scoopPourSteps,
      },
    },
    {
      caseId: 'drain_to_empty',
      input: {
        containers: [
          { id: 'trough', capacityLiters: 60.0, initialLiters: 40.0 },
        ],
        steps: [
          { op: 'drain', target: 'trough', liters: 25.0 },
          { op: 'drain', target: 'trough', liters: 20.0 },
        ],
      },
    },
    {
      caseId: 'evaporation_and_heat',
      input: {
        containers: [
          { id: 'trough', capacityLiters: 60.0, initialLiters: 0.0 },
        ],
        steps: [
          { op: 'fill', target: 'trough', kind: 'Water', liters: 10.0, tempC: 20.0 },
          { op: 'evaporate', target: 'trough', liters: 2.5 },
        ],
      },
    },
    {
      caseId: 'freeze_and_thaw',
      input: {
        containers: [
          { id: 'trough', capacityLiters: 60.0, initialLiters: 0.0 },
        ],
        steps: [
          { op: 'fill', target: 'trough', kind: 'Water', liters: 15.0, tempC: 10.0 },
          { op: 'freeze', target: 'trough', tempC: -5.0 },
          { op: 'thaw', target: 'trough', tempC: 25.0 },
        ],
      },
    },
  ];

  const cases = rawCases.map((entry) => ({
    caseId: entry.caseId,
    input: entry.input,
    expected: simulateFluidContainerCase(entry.input),
  }));

  return {
    module: 'fluid_container_ref',
    baselineSha: BASELINE_SHA,
    status: 'recorded',
    cases,
  };
}

function recordEvolutionAndRolesFixture() {
  const worldA = createWorldId({ deterministicSeed: 'golden_er_world_alpha' });
  const issuerA = createActorId({ deterministicSeed: 'golden_er_issuer_alpha' });
  const lizardA = createActorId({ deterministicSeed: 'golden_er_lizard_alpha' });

  const roleConfig = {
    version: 1,
    roles: [
      { id: 'none', legacyRole: 'DPS' },
      {
        id: 'warrior',
        legacyRole: 'DPS',
        requires: { parts: ['arm_r'], anyWeaponClasses: ['sword', 'axe', 'spear', 'dagger', 'unarmed'] },
      },
      {
        id: 'archer',
        legacyRole: 'DPS',
        requires: { parts: ['arm_l', 'arm_r'], weaponClasses: ['bow'] },
      },
    ],
    tags: [
      {
        id: 'tactician',
        minTier: 2,
        requires: { minInt: 10, traits: ['group_tactics'], forbidsRoles: ['none'] },
      },
      {
        id: 'commander',
        minTier: 3,
        requires: {
          minInt: 10,
          groupPermit: true,
          canSignal: true,
          social: ['camp', 'colony'],
          tags: ['tactician'],
        },
      },
    ],
    pools: [
      {
        speciesId: 'boarfolk',
        allowedCapabilities: {
          parts: ['arm_l', 'arm_r', 'throat'],
          weaponClasses: ['unarmed', 'axe', 'spear', 'shield', 'bow', 'dagger', 'sword'],
          skills: ['guard_parry'],
          actions: ['idle', 'walk', 'attack', 'roar'],
          traits: ['group_tactics'],
          social: ['camp'],
          maxInt: 14,
          groupPermit: true,
          canSignal: true,
          canParley: true,
        },
        entries: [
          { roleId: 'warrior', minTier: 1, weight: 50 },
          { roleId: 'archer', minTier: 1, weight: 50 },
        ],
        tags: [
          { tagId: 'tactician', minTier: 3, chance: 1 },
          { tagId: 'commander', minTier: 3, chance: 1 },
        ],
        fallback: 'none',
      },
      {
        speciesId: 'mossback_bear',
        allowedCapabilities: {
          parts: ['jaw', 'claw', 'leg'],
          weaponClasses: ['claw', 'bite'],
          actions: ['attack_bite', 'attack_claw_r', 'roar'],
          social: ['solitary'],
          maxInt: 4,
        },
        entries: [{ roleId: 'none', weight: 1 }],
        fallback: 'none',
      },
    ],
  };

  const boarCaps = {
    parts: ['arm_l', 'arm_r', 'throat'],
    weaponClasses: ['unarmed', 'axe', 'spear', 'shield', 'bow', 'dagger', 'sword'],
    skills: ['guard_parry'],
    actions: ['idle', 'walk', 'attack', 'roar'],
    traits: ['group_tactics'],
    int: 12,
    social: 'camp',
    groupPermit: true,
    canSignal: true,
    canParley: true,
  };

  const policy = createRolePolicy(roleConfig);
  const cases = [];

  // Case 1: Tier 0 fallback to none
  const t0Res = policy.resolve({
    speciesId: 'boarfolk',
    tier: 0,
    actorId: 'mob/["outer","boar"]/00000000',
    capabilities: boarCaps,
    roll: () => 0.1,
  });
  cases.push({
    caseId: 'role_tier0_fallback_none',
    input: { speciesId: 'boarfolk', tier: 0, roll: 0.1 },
    expected: t0Res,
  });

  // Case 2: Orthogonal tier x role on same species T1
  const t1Archer = policy.resolve({
    speciesId: 'boarfolk',
    tier: 1,
    actorId: 'mob/["outer","boar"]/00000001',
    capabilities: boarCaps,
    roll: () => 0.1,
  });
  const t1Warrior = policy.resolve({
    speciesId: 'boarfolk',
    tier: 1,
    actorId: 'mob/["outer","boar"]/00000002',
    capabilities: boarCaps,
    roll: () => 0.9,
  });
  cases.push({
    caseId: 'role_tier1_orthogonal_archer_and_warrior',
    input: { speciesId: 'boarfolk', tier: 1, rolls: [0.1, 0.9] },
    expected: { rollLow: t1Archer, rollHigh: t1Warrior },
  });

  // Case 3: Tier 3 tag stacking with and without groupPermit + solitary bear fallback
  const t3Full = policy.resolve({
    speciesId: 'boarfolk',
    tier: 3,
    actorId: 'mob/["outer","boar"]/00000003',
    capabilities: boarCaps,
    roll: () => 0.1,
  });
  const t3NoPermit = policy.resolve({
    speciesId: 'boarfolk',
    tier: 3,
    actorId: 'mob/["outer","boar"]/00000003',
    capabilities: { ...boarCaps, groupPermit: false },
    roll: () => 0.1,
  });
  const bearRes = policy.resolve({
    speciesId: 'mossback_bear',
    tier: 3,
    actorId: 'mob/["outer","bear"]/00000001',
    capabilities: {
      parts: ['jaw', 'claw', 'leg'],
      weaponClasses: ['claw', 'bite'],
      actions: ['attack_bite', 'attack_claw_r', 'roar'],
      social: 'solitary',
      int: 3,
    },
    roll: () => 0.1,
  });
  cases.push({
    caseId: 'role_tier3_tags_permit_and_solitary_bear',
    input: { speciesIds: ['boarfolk', 'mossback_bear'], tier: 3 },
    expected: { boarFull: t3Full, boarNoPermit: t3NoPermit, bear: bearRes },
  });

  // Case 4: Reject invalid RolePolicy config (unknown roleId in pool)
  let invalidPolicyErr = null;
  try {
    createRolePolicy({
      ...roleConfig,
      pools: [
        {
          ...roleConfig.pools[0],
          entries: [{ roleId: 'nonexistent_role', minTier: 1, weight: 10 }],
        },
      ],
    });
  } catch (err) {
    invalidPolicyErr = {
      name: err.name,
      issueCodes: Array.isArray(err.issues) ? err.issues.map((x) => x.code) : [],
      issuePaths: Array.isArray(err.issues) ? err.issues.map((x) => x.path) : [],
    };
  }
  cases.push({
    caseId: 'role_policy_reject_unknown_role',
    input: { invalidPoolRoleId: 'nonexistent_role' },
    expected: invalidPolicyErr,
  });

  // Evolution DAG + Naming authorization rules
  const evoRules = compileEvolution({
    version: 1,
    catalog: {
      species: {
        lizardfolk_stalker: families.profiles.lizardfolk_stalker,
        dragonkin: {
          speciesId: 'dragonkin',
          biomes: ['high_plateau', 'alpine_mountain', 'volcanic'],
          family: {
            id: 'dragonkin',
            ranks: ['common', 'veteran', 'elite', 'drakelord', 'pyroarch'],
            forms: ['base', 'crested_horns'],
          },
        },
      },
      looks: [
        { familyId: 'dragonkin', rank: 'common', specialty: null, form: 'base', regional: null },
      ],
      items: ['drake_amber_core'],
      biomes: ['swamp', 'river', 'river_network', 'high_plateau', 'alpine_mountain', 'volcanic'],
    },
    nodes: [
      { id: 'lizardfolk', speciesId: 'lizardfolk_stalker', familyId: 'lizardfolk' },
      {
        id: 'dragonkin_base',
        speciesId: 'dragonkin',
        familyId: 'dragonkin',
        form: 'base',
        look: { familyId: 'dragonkin', rank: 'common', specialty: null, form: 'base', regional: null },
        lookBiomeId: 'high_plateau',
        namingOnly: true,
      },
    ],
    edges: [
      {
        id: 'lizardfolk_to_dragonkin_naming',
        from: 'lizardfolk',
        to: 'dragonkin_base',
        trigger: 'naming',
        priority: 100,
        residency: true,
        targetLookBiomeId: 'high_plateau',
        when: {
          all: [
            'alive',
            'not_in_combat',
            'same_domain',
            'in_range',
            'no_in_progress',
            'one_defend',
            'naming_authorized',
            'naming_quota',
            'catalyst_ready',
          ],
        },
        cost: {
          items: [{ itemId: 'drake_amber_core', count: 1 }],
          evidence: [{ kind: 'camp.defended', count: 1 }],
          namingPermit: true,
        },
      },
    ],
    conditions: [
      { id: 'alive', source: 'member', path: 'alive', op: 'eq', value: true, reason: 'member_not_alive' },
      { id: 'not_in_combat', source: 'member', path: 'inCombat', op: 'eq', value: false, reason: 'member_in_combat' },
      { id: 'same_domain', source: 'member', path: 'sameDomain', op: 'eq', value: true, reason: 'different_domain' },
      { id: 'in_range', source: 'member', path: 'inRange', op: 'eq', value: true, reason: 'out_of_range' },
      { id: 'no_in_progress', source: 'member', path: 'inProgress', op: 'eq', value: false, reason: 'change_in_progress' },
      {
        id: 'one_defend',
        source: 'member',
        path: 'evidence',
        op: 'evidenceGte',
        value: { kind: 'camp.defended', min: 1, maxAgeDays: 14 },
        reason: 'missing_defend_evidence',
      },
      { id: 'naming_authorized', source: 'facts', path: 'naming.authorized', op: 'eq', value: true, reason: 'missing_naming_permit' },
      { id: 'naming_quota', source: 'facts', path: 'naming.quotaRemaining', op: 'gte', value: 1, reason: 'naming_quota_exhausted' },
      { id: 'catalyst_ready', source: 'facts', path: 'catalyst.drake_amber_core', op: 'gte', value: 1, reason: 'missing_catalyst' },
    ],
  });

  const baseMember = {
    actorId: lizardA,
    campId: 'camp_swamp_01',
    worldId: worldA,
    revision: 0,
    alive: true,
    speciesId: 'lizardfolk_stalker',
    familyId: 'lizardfolk',
    form: 'base',
    tier: 0,
    roleId: 'warrior',
    tags: ['tactician'],
    legacyRole: 'DPS',
    hpRatio: 0.62,
    biomeId: 'swamp',
    siteBiomeId: 'swamp',
    domainId: 0,
    pos: { x: 12, y: 0, z: -4 },
    parts: ['head', 'torso', 'arm_l', 'arm_r', 'tail_lizard'],
    brokenParts: ['tail_lizard'],
    equippedIds: ['inst_spear_01', 'inst_shield_02'],
    memory: { state: 'ROUTINE', suspicion: 10, searchDurationMs: 9000 },
    bonds: [{ targetId: 'npc_elder', trust: 40 }],
    ownerId: 'clan_marsh',
    factionId: 'lizardfolk_swamp',
    inCombat: false,
    sameDomain: true,
    inRange: true,
    inProgress: false,
    present: true,
    evidence: [
      { id: 'ev_def_1', kind: 'camp.defended', verified: true, day: 4, actorId: lizardA, worldId: worldA, commandId: 'def_cmd_1' },
    ],
    usedEvidenceIds: [],
  };

  // Case 5: Naming rule evaluation without permit vs with permit
  const evalDenied = evoRules.evaluate({
    member: baseMember,
    facts: { worldId: worldA, naming: { authorized: false, quotaRemaining: 0 }, catalyst: { drake_amber_core: 2 } },
    trigger: 'naming',
    day: 5,
  });
  const evalAllowed = evoRules.evaluate({
    member: baseMember,
    facts: { worldId: worldA, naming: { authorized: true, quotaRemaining: 1, permitId: 'perm_1' }, catalyst: { drake_amber_core: 1 } },
    trigger: 'naming',
    day: 5,
  });
  cases.push({
    caseId: 'evolution_naming_permit_gap_and_allow',
    input: { edgeId: 'lizardfolk_to_dragonkin_naming', trigger: 'naming', day: 5 },
    expected: {
      denied: {
        ok: evalDenied.ok,
        canEvolve: evalDenied.canEvolve,
        reason: evalDenied.reason,
        gapReasons: evalDenied.evaluations[0].gaps.map((g) => g.reason),
      },
      allowed: {
        ok: evalAllowed.ok,
        canEvolve: evalAllowed.canEvolve,
        reason: evalAllowed.reason,
        candidateEdgeIds: evalAllowed.candidates.map((c) => c.edgeId),
      },
    },
  });

  // Case 6: Evolution DAG cycle rejection
  let cycleErr = null;
  try {
    compileEvolution({
      nodes: [
        { id: 'node_a', speciesId: 'sp_a' },
        { id: 'node_b', speciesId: 'sp_b' },
      ],
      edges: [
        { id: 'e_ab', from: 'node_a', to: 'node_b', trigger: 'day_boundary', priority: 10, when: 'c1', cost: {} },
        { id: 'e_ba', from: 'node_b', to: 'node_a', trigger: 'day_boundary', priority: 10, when: 'c1', cost: {} },
      ],
      conditions: [
        { id: 'c1', source: 'member', path: 'alive', op: 'eq', value: true },
      ],
    });
  } catch (err) {
    cycleErr = { code: err.code ?? null, name: err.name };
  }
  cases.push({
    caseId: 'evolution_dag_cycle_rejected',
    input: { cycle: ['node_a', 'node_b', 'node_a'] },
    expected: cycleErr,
  });

  // Case 7: EvolutionTransaction rejects missing naming authorizer and commits authorized naming
  {
    const eventBus = createEventBus();
    const inv = createInventoryService({ sessionId: 'golden_evo', eventBus, nowMs: () => 1000, defaultMaxSlots: 20 });
    inv.addItems(issuerA, [{ id: 'drake_amber_core', quantity: 2 }], { commandId: 'seed_golden_evo' });

    const cloneJson = (v) => JSON.parse(JSON.stringify(v));
    let storedMember = cloneJson(baseMember);
    const members = {
      readMember: ({ campId, actorId }) => (
        campId === 'camp_swamp_01' && actorId === lizardA ? Object.freeze(cloneJson(storedMember)) : null
      ),
      prepareMemberChange: ({ campId, actorId, expectedRevision, next }) => {
        if (campId !== 'camp_swamp_01' || actorId !== lizardA) return { ok: false, reason: 'member_not_found' };
        if (storedMember.revision !== expectedRevision) return { ok: false, reason: 'revision_mismatch' };
        const saved = cloneJson(storedMember);
        let used = false;
        let reverted = false;
        return {
          ok: true,
          commit() {
            if (used) return { ok: false, reason: 'ticket_already_used' };
            used = true;
            storedMember = cloneJson({ ...storedMember, ...next, revision: expectedRevision + 1 });
            return { ok: true, revision: storedMember.revision };
          },
          rollback() {
            if (!reverted) {
              reverted = true;
              storedMember = cloneJson(saved);
            }
            return { ok: true };
          },
        };
      },
    };

    let ledgerState = {
      worldId: worldA,
      revision: 0,
      locks: {},
      evolvedDayByActor: {},
      receipts: {},
      quotaByIssuer: { [issuerA]: 2 },
      permits: { permit_golden_1: { issuerId: issuerA, revision: 1, consumed: false } },
      claimedTitles: {},
      claimedSlots: {},
      consumedEvidence: {},
    };
    const rKey = (w, i, c) => JSON.stringify([w, i, c]);
    const ledger = {
      worldId: worldA,
      getRevision: () => ledgerState.revision,
      createSavepoint: () => ({ snap: cloneJson(ledgerState) }),
      rollbackToSavepoint: (sp) => {
        ledgerState = cloneJson(sp.snap);
        return { ok: true };
      },
      commitSavepoint: () => ({ ok: true }),
      getReceipt: ({ worldId, issuerId, commandId }) => ledgerState.receipts[rKey(worldId, issuerId, commandId)] ?? null,
      canCommitMember: ({ worldId, actorId, day }) => (
        worldId !== ledgerState.worldId
          ? { ok: false, reason: 'world_mismatch' }
          : (ledgerState.evolvedDayByActor[actorId] === day ? { ok: false, reason: 'already_evolved_today' } : { ok: true })
      ),
      lockMember: ({ worldId, actorId, commandId, day }) => {
        if (worldId !== ledgerState.worldId) return { ok: false, reason: 'world_mismatch' };
        if (ledgerState.locks[actorId]) return { ok: false, reason: 'member_locked' };
        if (ledgerState.evolvedDayByActor[actorId] === day) return { ok: false, reason: 'already_evolved_today' };
        ledgerState.locks[actorId] = commandId;
        ledgerState.evolvedDayByActor[actorId] = day;
        ledgerState.revision += 1;
        return { ok: true };
      },
      checkUniqueSlot: ({ worldId, slotKey }) => (
        worldId !== ledgerState.worldId
          ? { ok: false, reason: 'world_mismatch' }
          : (ledgerState.claimedSlots[slotKey] ? { ok: false, reason: 'unique_slot_occupied' } : { ok: true })
      ),
      claimUniqueSlot: ({ worldId, slotKey, actorId }) => {
        if (worldId !== ledgerState.worldId) return { ok: false, reason: 'world_mismatch' };
        if (ledgerState.claimedSlots[slotKey]) return { ok: false, reason: 'unique_slot_occupied' };
        ledgerState.claimedSlots[slotKey] = { actorId, alive: true };
        ledgerState.revision += 1;
        return { ok: true };
      },
      checkNaming: ({ worldId, issuerId, titleId, permitId, revision }) => {
        if (worldId !== ledgerState.worldId) return { ok: false, reason: 'world_mismatch' };
        const pm = ledgerState.permits[permitId];
        if (!pm || pm.consumed || pm.revision !== revision || pm.issuerId !== issuerId) {
          return { ok: false, reason: 'permit_invalid' };
        }
        if (ledgerState.claimedTitles[titleId]) return { ok: false, reason: 'title_already_claimed' };
        if ((ledgerState.quotaByIssuer[issuerId] ?? 0) < 1) return { ok: false, reason: 'naming_quota_exhausted' };
        return { ok: true };
      },
      consumeNaming: ({ worldId, issuerId, actorId, titleId, permitId, revision }) => {
        if (worldId !== ledgerState.worldId) return { ok: false, reason: 'world_mismatch' };
        const pm = ledgerState.permits[permitId];
        if (!pm || pm.consumed || pm.revision !== revision || pm.issuerId !== issuerId) {
          return { ok: false, reason: 'permit_invalid' };
        }
        if (ledgerState.claimedTitles[titleId]) return { ok: false, reason: 'title_already_claimed' };
        if ((ledgerState.quotaByIssuer[issuerId] ?? 0) < 1) return { ok: false, reason: 'naming_quota_exhausted' };
        ledgerState.quotaByIssuer[issuerId] -= 1;
        pm.consumed = true;
        ledgerState.claimedTitles[titleId] = { actorId, issuerId };
        ledgerState.revision += 1;
        return { ok: true, claimId: `claim_${titleId}`, quotaRemaining: ledgerState.quotaByIssuer[issuerId] };
      },
      hasConsumedEvidence: ({ worldId, actorId, evidenceId }) => (
        Boolean(ledgerState.consumedEvidence[JSON.stringify([worldId, actorId, evidenceId])])
      ),
      consumeEvidence: ({ worldId, actorId, evidenceIds }) => {
        for (const eid of evidenceIds) {
          const k = JSON.stringify([worldId, actorId, eid]);
          if (ledgerState.consumedEvidence[k]) return { ok: false, reason: 'evidence_already_consumed' };
        }
        for (const eid of evidenceIds) {
          ledgerState.consumedEvidence[JSON.stringify([worldId, actorId, eid])] = true;
        }
        ledgerState.revision += 1;
        return { ok: true };
      },
      recordReceipt: ({ worldId, issuerId, commandId, payloadHash, receipt }) => {
        ledgerState.receipts[rKey(worldId, issuerId, commandId)] = { payloadHash, receipt: cloneJson(receipt) };
        delete ledgerState.locks[receipt.actorId];
        ledgerState.revision += 1;
        return { ok: true };
      },
    };

    const validateMigration = ({ member }) => ({
      ok: true,
      footprintOk: true,
      parts: ['head', 'torso', 'arm_l', 'arm_r', 'tail_drake', 'crest'],
      brokenPartsMap: { tail_lizard: 'tail_drake' },
      equippedIds: member.equippedIds.slice(0, 1),
      unequippedIds: member.equippedIds.slice(1),
      roleId: member.roleId,
      tags: member.tags,
      legacyRole: member.legacyRole,
    });

    const req = {
      worldId: worldA,
      commandId: 'cmd_golden_evo_01',
      actorId: lizardA,
      campId: 'camp_swamp_01',
      edgeId: 'lizardfolk_to_dragonkin_naming',
      expectedRevision: 0,
      titleId: 'title:ash_drake_01',
    };
    const ctx = { worldId: worldA, issuerId: issuerA, day: 5, issuerDomainId: 0 };

    const txNoAuth = createEvolutionTransaction({
      rules: evoRules,
      members,
      inventory: inv,
      ledger,
      looks: expansionLooks,
      validateMigration,
    });
    const noAuthRes = txNoAuth.preview(req, ctx);

    const txAuth = createEvolutionTransaction({
      rules: evoRules,
      members,
      inventory: inv,
      ledger,
      looks: expansionLooks,
      validateMigration,
      authorizeNaming: () => ({ ok: true, permitId: 'permit_golden_1', revision: 1, quotaRemaining: 2, worldId: worldA }),
    });
    const commitRes = txAuth.commit(req, ctx);

    cases.push({
      caseId: 'evolution_tx_reject_unauth_and_commit_authorized',
      input: { edgeId: req.edgeId, commandId: req.commandId, initialCatalyst: 2 },
      expected: {
        noAuthorizerPreview: {
          ok: noAuthRes.ok,
          reason: noAuthRes.reason,
        },
        authorizedCommit: {
          ok: commitRes.ok,
          idempotentReplay: commitRes.idempotentReplay,
          committedRevision: commitRes.committedRevision,
          remainingCatalyst: inv.getItemCount(issuerA, 'drake_amber_core'),
          nextSpeciesId: storedMember.speciesId,
          nextFamilyId: storedMember.familyId,
          nextForm: storedMember.form,
          nextBrokenParts: storedMember.brokenParts,
          nextEquippedIds: storedMember.equippedIds,
          nextUnequippedIds: storedMember.unequippedIds,
        },
      },
    });
  }

  return {
    module: 'evolution_and_roles',
    baselineSha: BASELINE_SHA,
    status: 'recorded',
    cases,
  };
}

function recordProfessionRosterFixture() {
  const worldA = createWorldId({ deterministicSeed: 'golden_pr_world_alpha' });
  const worldB = createWorldId({ deterministicSeed: 'golden_pr_world_beta' });
  const profileA = createProfileId({ deterministicSeed: 'golden_pr_profile_alpha' });
  const actorA = createActorId({ deterministicSeed: 'golden_pr_actor_alpha' });
  const passA = createPassportId({ deterministicSeed: 'golden_pr_pass_alpha' });
  const passB = createPassportId({ deterministicSeed: 'golden_pr_pass_beta' });

  const cases = [];

  // Case 1: ProfessionCatalog lookup and unknown rejection
  const allIds = professionCatalog.listProfessions().map((entry) => entry.id);
  const cookEntry = professionCatalog.getProfession('cooking');
  const unknownEntry = professionCatalog.getProfession('nonexistent_craft');
  const householdResolve = professionCatalog.resolve({ source: 'household', id: 'blacksmith' });
  cases.push({
    caseId: 'catalog_canonical_ids_and_unknown_reject',
    input: { lookupIds: ['cooking', 'nonexistent_craft'], householdId: 'blacksmith' },
    expected: {
      totalCount: allIds.length,
      ids: allIds,
      cookingKnown: Boolean(cookEntry),
      cookingId: cookEntry?.id ?? null,
      unknownResult: unknownEntry ?? null,
      householdResolvedProfessionId: householdResolve?.professionId ?? null,
      householdResolvedOk: householdResolve?.ok ?? false,
    },
  });

  // Case 2: ProfessionProgress verified completion, idempotent replay, and forged receipt reject
  const sourceReceipts = new Map();
  const progress = createProfessionProgress({
    worldId: worldA,
    readSourceReceipt: (req) => sourceReceipts.get(req.commandId) ?? null,
    readRewardReceipt: () => null,
  });

  sourceReceipts.set('cmd_cook_1', {
    ok: true,
    committed: true,
    staged: false,
    worldId: worldA,
    actorId: actorA,
    commandId: 'cmd_cook_1',
    sourceId: 'evt_cook_1',
    eventId: 'evt_cook_1',
    operation: 'cook_dish',
    domain: 'cooking',
    stationId: 'station_hearth_1',
    stationRevision: 1,
    produced: [{ itemId: 'crusty_bread', quantity: 2 }],
    totalProducedQuantity: 2,
  });
  sourceReceipts.set('cmd_fish_1', {
    ok: true,
    committed: true,
    staged: false,
    worldId: worldA,
    actorId: actorA,
    commandId: 'cmd_fish_1',
    sourceId: 'evt_fish_1',
    eventId: 'evt_fish_1',
    operation: 'catch_fish',
    domain: 'farming',
    stationId: 'station_dock_1',
    stationRevision: 2,
    produced: [{ itemId: 'river_fish', quantity: 1 }],
    totalProducedQuantity: 1,
  });

  const rec1 = progress.recordCompletion({
    worldId: worldA,
    actorId: actorA,
    passportId: passA,
    commandId: 'cmd_cook_1',
    operation: 'cook_dish',
    domain: 'cooking',
    stationId: 'station_hearth_1',
    stationRevision: 1,
    sourceId: 'evt_cook_1',
    subjectKind: 'player',
  });
  const rec1Replay = progress.recordCompletion({
    worldId: worldA,
    actorId: actorA,
    passportId: passA,
    commandId: 'cmd_cook_1',
    operation: 'cook_dish',
    domain: 'cooking',
    stationId: 'station_hearth_1',
    stationRevision: 1,
    sourceId: 'evt_cook_1',
    subjectKind: 'player',
  });
  const recForged = progress.recordCompletion({
    worldId: worldA,
    actorId: actorA,
    passportId: passA,
    commandId: 'cmd_missing_receipt',
    operation: 'cook_dish',
    domain: 'cooking',
    stationId: 'station_hearth_1',
    stationRevision: 3,
    sourceId: 'evt_forged',
    subjectKind: 'player',
  });
  progress.recordCompletion({
    worldId: worldA,
    actorId: actorA,
    passportId: passA,
    commandId: 'cmd_fish_1',
    operation: 'catch_fish',
    domain: 'farming',
    stationId: 'station_dock_1',
    stationRevision: 2,
    sourceId: 'evt_fish_1',
    subjectKind: 'player',
  });

  cases.push({
    caseId: 'progress_completion_idempotent_and_forged_reject',
    input: { commandIds: ['cmd_cook_1', 'cmd_cook_1', 'cmd_missing_receipt'] },
    expected: {
      firstCommit: {
        ok: rec1.ok,
        idempotentReplay: rec1.idempotentReplay ?? false,
        professionId: rec1.professionId ?? rec1.entry?.professionId ?? null,
        rank: rec1.entry?.rank ?? null,
        experience: rec1.entry?.experience ?? null,
      },
      replay: {
        ok: rec1Replay.ok,
        idempotentReplay: rec1Replay.idempotentReplay ?? false,
      },
      forgedRejected: {
        ok: recForged.ok,
        reason: recForged.reason,
      },
    },
  });

  // Case 3 & 4 & 5: ProfessionRoster activation, safe switch, and fail-closed gates
  const makeActive = (overrides = {}) => ({
    enabled: true,
    worldId: worldA,
    profileId: profileA,
    actorId: actorA,
    passportId: passA,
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
    actorDisplayName: '艾林',
    knownMaterials: ['river_fish', 'fresh_greens'],
    knownRecipeIds: ['recipe_fish_stew', 'recipe_hearth_bread'],
    knownRecipes: [
      {
        recipeId: 'recipe_fish_stew',
        labelZh: '河鱼炖锅',
        ingredientIds: ['river_fish', 'fresh_greens'],
        professionId: 'cooking',
      },
    ],
    passport: {
      passportId: passA,
      profileId: profileA,
      name: '艾林',
      raceId: 'human',
      classId: 'fighter',
      subclassId: 'battle_master',
      revision: 0,
      archived: false,
      progression: {
        professionProgress: [],
        recipeIds: ['recipe_fish_stew', 'recipe_hearth_bread'],
      },
    },
    ...overrides,
  });

  let currentActive = makeActive();
  const roster = createProfessionRoster({
    worldId: worldA,
    progress,
    readActive: () => currentActive,
  });

  const initialList = roster.list();
  const selCook = roster.select({ professionId: 'cooking', expectedRevision: initialList.revision });
  const selFish = roster.select({ professionId: 'fishing', expectedRevision: selCook.revision });

  cases.push({
    caseId: 'roster_activate_cooking_and_switch_fishing',
    input: { sequence: ['cooking', 'fishing'], safeLocation: true },
    expected: {
      initial: {
        ok: initialList.ok,
        canSelect: initialList.canSelect,
        activeProfessionId: initialList.activeProfessionId,
        subclassId: initialList.subclassId,
        recipeIds: initialList.recipeIds,
      },
      selectCooking: {
        ok: selCook.ok,
        activeProfessionId: selCook.activeProfessionId,
        revision: selCook.revision,
      },
      selectFishing: {
        ok: selFish.ok,
        activeProfessionId: selFish.activeProfessionId,
        revision: selFish.revision,
        subclassPreserved: roster.list().subclassId,
        recipesPreserved: roster.list().recipeIds,
      },
    },
  });

  // Case 4: Unsafe location and combat reject switching without mutating active profession
  currentActive = makeActive({ location: { safe: false, zoneId: 'wild_marsh', labelZh: '黑沼外缘' } });
  const unsafeRes = roster.select({ professionId: 'cooking', expectedRevision: selFish.revision });

  currentActive = makeActive({ inCombat: true });
  const combatRes = roster.select({ professionId: 'cooking', expectedRevision: selFish.revision });

  cases.push({
    caseId: 'roster_reject_unsafe_location_and_combat',
    input: { attempts: ['unsafe_location', 'in_combat'] },
    expected: {
      unsafeLocation: { ok: unsafeRes.ok, reason: unsafeRes.reason },
      inCombat: { ok: combatRes.ok, reason: combatRes.reason },
    },
  });

  // Case 5: Read-only guest and mismatched passport rejected
  currentActive = makeActive({ readOnly: true, authority: 'guest', inRoom: true });
  const guestRes = roster.select({ professionId: 'cooking', expectedRevision: selFish.revision });

  currentActive = makeActive({ passportId: passB });
  const mismatchRes = roster.select({ professionId: 'cooking', expectedRevision: selFish.revision });
  roster.dispose();

  cases.push({
    caseId: 'roster_reject_readonly_guest_and_passport_mismatch',
    input: { attempts: ['read_only_guest', 'passport_mismatch'] },
    expected: {
      readOnlyGuest: { ok: guestRes.ok, reason: guestRes.reason },
      passportMismatch: { ok: mismatchRes.ok, reason: mismatchRes.reason },
    },
  });

  // Case 6: ResidentProfessions source resolution (legacy vs canonical) and cross-world isolation
  const rpA = createResidentProfessions({ worldId: worldA });
  const resolvedTailor = rpA.resolveSource({ source: 'actor_disposition', id: 'retired_tailor' });
  const resolvedHouseholdSmith = rpA.resolveSource({ source: 'household', id: 'blacksmith' });
  const resolvedUnknown = rpA.resolveSource({ source: 'household', id: 'unknown_trade' });
  cases.push({
    caseId: 'resident_professions_source_resolution_and_reject',
    input: {
      worldA,
      worldB,
      queries: [
        { source: 'actor_disposition', id: 'retired_tailor' },
        { source: 'household', id: 'blacksmith' },
        { source: 'household', id: 'unknown_trade' },
      ],
    },
    expected: {
      retiredTailor: {
        ok: resolvedTailor.ok,
        kind: resolvedTailor.kind,
        professionId: resolvedTailor.professionId,
        grantsCraftSkill: resolvedTailor.qualification.grantsCraftSkill,
      },
      householdSmith: {
        ok: resolvedHouseholdSmith.ok,
        kind: resolvedHouseholdSmith.kind,
        professionId: resolvedHouseholdSmith.professionId,
      },
      unknownSource: {
        ok: resolvedUnknown.ok,
        reason: resolvedUnknown.reason ?? null,
      },
    },
  });

  return {
    module: 'profession_roster',
    baselineSha: BASELINE_SHA,
    status: 'recorded',
    cases,
  };
}

function recordResidentTradePortFixture() {
  const worldId = createWorldId({ deterministicSeed: 'golden_rtp_world_alpha' });
  const roomId = createRoomId({ deterministicSeed: 'golden_rtp_room_alpha' });
  const otherRoomId = createRoomId({ deterministicSeed: 'golden_rtp_room_beta' });
  const epoch = 'epoch_golden_rtp_1';
  const scope = { worldId, roomId, epoch };
  const guestA = createActorId({ deterministicSeed: 'golden_rtp_guest_a' });
  const guestB = createActorId({ deterministicSeed: 'golden_rtp_guest_b' });
  const npcId = 'npc_merchant_maren';
  const npcInv = 'inv_merchant_maren';

  function makeHarness(opts = {}) {
    const eventBus = createEventBus();
    const publishedEvents = [];
    eventBus.subscribeAll((ev) => publishedEvents.push(ev.type));

    const ledger = createEconomyLedger({
      sessionId: roomId,
      eventBus,
      initialBalancesCp: {
        [guestA]: opts.balanceA ?? 500,
        [guestB]: opts.balanceB ?? 500,
        [npcInv]: opts.balanceNpc ?? 1000,
      },
    });
    const inventory = createInventoryService({
      sessionId: roomId,
      eventBus,
      defaultMaxSlots: 20,
    });
    inventory.ensureActor(guestA, opts.itemsA ?? [], { maxSlots: 20, maxWeightKg: 50 });
    inventory.ensureActor(guestB, opts.itemsB ?? [], { maxSlots: 20, maxWeightKg: 50 });
    inventory.ensureActor(
      npcInv,
      opts.itemsNpc ?? [{ id: 'apple', quantity: 1, weightKg: 0.2 }],
      { maxSlots: 20, maxWeightKg: 100 }
    );
    const coordinator = createTransactionCoordinator({
      economyLedger: ledger,
      inventoryService: inventory,
      eventBus,
      sessionId: roomId,
    });
    let gameSec = opts.initialGameSec ?? 100;
    const clock = { getGameSec: () => gameSec, now: () => gameSec * 1000 };
    const npcMeta = {
      inventoryId: npcInv,
      tradeEnabled: true,
      trade: {
        prices: { apple: { unitPriceCp: 25 }, bread: { unitPriceCp: 40 } },
        sellPrices: {},
      },
    };
    const port = createResidentTradePort({
      scope,
      economyLedger: ledger,
      inventoryService: inventory,
      transactionCoordinator: coordinator,
      clock,
      resolveNpc: (id) => (id === npcId ? npcMeta : null),
      ...(opts.affinityService ? { affinityService: opts.affinityService } : null),
    });
    return {
      ledger,
      inventory,
      port,
      publishedEvents,
      setGameSec: (s) => {
        gameSec = s;
      },
    };
  }

  function makeQuoteCtx(overrides = {}) {
    const rawIntent = {
      v: 1,
      npcId,
      verb: 'trade',
      expectedRevision: 0,
      action: 'quote',
      itemId: overrides.itemId ?? 'apple',
      side: overrides.side ?? 'buy',
      quantity: overrides.quantity ?? 1,
    };
    const parsed = readResidentIntent(rawIntent);
    return {
      commandId: overrides.commandId ?? 'cmd_q_1',
      scope: overrides.scope ?? scope,
      actor: {
        actorId: overrides.actorId ?? guestA,
        domainId: SpatialDomainId.OVERWORLD,
        floorId: 0,
        position: { x: 0, y: 0, z: 0 },
      },
      npcId,
      inventoryId: npcInv,
      intent: parsed.intent,
      intentDigest: parsed.digest,
      npc: {
        npcId,
        inventoryId: npcInv,
        status: 'active',
        stance: 'NEUTRAL',
        revision: 0,
        bindingEpoch: 0,
        domainId: SpatialDomainId.OVERWORLD,
        floorId: 0,
        position: { x: 1, y: 0, z: 0 },
      },
    };
  }

  function makeAcceptCtx(quoteId, overrides = {}) {
    const rawIntent = {
      v: 1,
      npcId,
      verb: 'trade',
      expectedRevision: 0,
      action: 'accept',
      quoteId,
    };
    const parsed = readResidentIntent(rawIntent);
    return {
      commandId: overrides.commandId ?? 'cmd_a_1',
      scope: overrides.scope ?? scope,
      actor: {
        actorId: overrides.actorId ?? guestA,
        domainId: SpatialDomainId.OVERWORLD,
        floorId: 0,
        position: { x: 0, y: 0, z: 0 },
      },
      npcId,
      inventoryId: npcInv,
      intent: parsed.intent,
      intentDigest: parsed.digest,
      npc: {
        npcId,
        inventoryId: npcInv,
        status: 'active',
        stance: 'NEUTRAL',
        revision: 0,
        bindingEpoch: 0,
        domainId: SpatialDomainId.OVERWORLD,
        floorId: 0,
        position: { x: 1, y: 0, z: 0 },
      },
    };
  }

  const cases = [];

  // Case 1: Last-item contention between Guest A and Guest B
  {
    const h = makeHarness();
    const qA = h.port.quote(makeQuoteCtx({ commandId: 'q_a', actorId: guestA }));
    const qB = h.port.quote(makeQuoteCtx({ commandId: 'q_b', actorId: guestB }));
    const pA = h.port.prepare(makeAcceptCtx(qA.quote.quoteId, { commandId: 'a_1', actorId: guestA }));
    const pB = h.port.prepare(makeAcceptCtx(qB.quote.quoteId, { commandId: 'b_1', actorId: guestB }));
    const cA = pA.commit();
    const cB = pB.commit();

    cases.push({
      caseId: 'trade_last_item_contention_first_wins_second_stale',
      input: { itemId: 'apple', initialStock: 1, unitPriceCp: 25, buyerBalancesCp: [500, 500] },
      expected: {
        quoteA: { ok: qA.ok, unitPriceCp: qA.quote.unitPriceCp, totalCostCp: qA.quote.totalCostCp, ttlSec: qA.quote.ttlSec },
        commitA: { ok: cA.ok, publicChanged: pA.publicChanged, nextCanTrade: pA.nextCanTrade },
        commitB: { ok: cB.ok, code: cB.code },
        finalBalancesCp: {
          guestA: h.ledger.getBalanceCp(guestA),
          guestB: h.ledger.getBalanceCp(guestB),
          npc: h.ledger.getBalanceCp(npcInv),
        },
        finalAppleCounts: {
          guestA: h.inventory.getItemCount(guestA, 'apple'),
          guestB: h.inventory.getItemCount(guestB, 'apple'),
          npc: h.inventory.getItemCount(npcInv, 'apple'),
        },
        canTradeAfter: h.port.canTrade(npcId),
      },
    });
    h.port.dispose();
  }

  // Case 2: Abort first prepared tx allows second buyer to commit cleanly
  {
    const h = makeHarness();
    const qA = h.port.quote(makeQuoteCtx({ commandId: 'ab_qa', actorId: guestA }));
    const qB = h.port.quote(makeQuoteCtx({ commandId: 'ab_qb', actorId: guestB }));
    const pA = h.port.prepare(makeAcceptCtx(qA.quote.quoteId, { commandId: 'ab_aa', actorId: guestA }));
    const pB = h.port.prepare(makeAcceptCtx(qB.quote.quoteId, { commandId: 'ab_ab', actorId: guestB }));
    const abortA = pA.abort();
    const abortARepeat = pA.abort();
    const cB = pB.commit();

    cases.push({
      caseId: 'trade_abort_first_allows_second_commit',
      input: { itemId: 'apple', initialStock: 1, abortedBy: 'guestA', committedBy: 'guestB' },
      expected: {
        abortA: { ok: abortA.ok },
        abortARepeat: { ok: abortARepeat.ok, alreadyAborted: abortARepeat.alreadyAborted },
        commitB: { ok: cB.ok },
        finalBalancesCp: {
          guestA: h.ledger.getBalanceCp(guestA),
          guestB: h.ledger.getBalanceCp(guestB),
          npc: h.ledger.getBalanceCp(npcInv),
        },
        finalAppleCounts: {
          guestA: h.inventory.getItemCount(guestA, 'apple'),
          guestB: h.inventory.getItemCount(guestB, 'apple'),
          npc: h.inventory.getItemCount(npcInv, 'apple'),
        },
      },
    });
    h.port.dispose();
  }

  // Case 3: LIFO rollback when affinityService fails during commit
  {
    const rollbackLog = [];
    const failingAffinity = {
      getRevision: () => 0,
      createSavepoint: () => {
        rollbackLog.push('createSavepoint');
        return { rev: 0 };
      },
      rollbackToSavepoint: () => {
        rollbackLog.push('rollbackToSavepoint');
      },
      commitSavepoint: () => {
        rollbackLog.push('commitSavepoint');
      },
      recordTrade: () => {
        rollbackLog.push('recordTrade_fail');
        return { ok: false, reason: 'affinity_write_failed' };
      },
    };
    const h = makeHarness({ affinityService: failingAffinity });
    const qA = h.port.quote(makeQuoteCtx({ commandId: 'rb_qa', actorId: guestA }));
    const pA = h.port.prepare(makeAcceptCtx(qA.quote.quoteId, { commandId: 'rb_aa', actorId: guestA }));
    const cA = pA.ok ? pA.commit() : pA;

    cases.push({
      caseId: 'trade_lifo_rollback_on_affinity_failure',
      input: { itemId: 'apple', affinityFailure: 'affinity_write_failed' },
      expected: {
        prepareOk: pA.ok,
        resultOk: cA.ok,
        code: cA.code ?? null,
        reason: cA.reason ?? null,
        rollbackLog,
        restoredBalancesCp: {
          guestA: h.ledger.getBalanceCp(guestA),
          npc: h.ledger.getBalanceCp(npcInv),
        },
        restoredAppleCounts: {
          guestA: h.inventory.getItemCount(guestA, 'apple'),
          npc: h.inventory.getItemCount(npcInv, 'apple'),
        },
      },
    });
    h.port.dispose();
  }

  // Case 4: Reject expired quote after TTL elapses
  {
    const h = makeHarness({ initialGameSec: 100 });
    const qA = h.port.quote(makeQuoteCtx({ commandId: 'exp_qa', actorId: guestA }));
    h.setGameSec(161);
    const pExpired = h.port.prepare(makeAcceptCtx(qA.quote.quoteId, { commandId: 'exp_aa', actorId: guestA }));

    cases.push({
      caseId: 'trade_reject_expired_quote',
      input: { quotedAtSec: 100, ttlSec: qA.quote.ttlSec, acceptedAtSec: 161 },
      expected: {
        ok: pExpired.ok,
        code: pExpired.code,
        reason: pExpired.reason,
      },
    });
    h.port.dispose();
  }

  // Case 5: Reject insufficient funds and cross-room scope
  {
    const h = makeHarness({ balanceA: 10 });
    const qPoor = h.port.quote(makeQuoteCtx({ commandId: 'poor_q', actorId: guestA }));
    const pPoor = qPoor.ok
      ? h.port.prepare(makeAcceptCtx(qPoor.quote.quoteId, { commandId: 'poor_a', actorId: guestA }))
      : qPoor;
    const crossScopeQ = h.port.quote(
      makeQuoteCtx({
        commandId: 'xscope_q',
        actorId: guestB,
        scope: { worldId, roomId: otherRoomId, epoch },
      })
    );

    cases.push({
      caseId: 'trade_reject_insufficient_funds_and_cross_scope',
      input: { buyerBalanceCp: 10, itemPriceCp: 25, crossScopeRoomId: otherRoomId },
      expected: {
        insufficientFunds: { ok: pPoor.ok, code: pPoor.code, reason: pPoor.reason },
        crossScope: { ok: crossScopeQ.ok, code: crossScopeQ.code, reason: crossScopeQ.reason },
        balanceUntouchedCp: h.ledger.getBalanceCp(guestA),
        stockUntouched: h.inventory.getItemCount(npcInv, 'apple'),
      },
    });
    h.port.dispose();
  }

  return {
    module: 'resident_trade_port',
    baselineSha: BASELINE_SHA,
    status: 'recorded',
    cases,
  };
}

async function recordResidentPartyPortFixture() {
  const partyPortPath = path.join(REPO_ROOT, 'src', 'app', 'ResidentPartyPort.js');
  let partyMod;
  let rosterMod;
  try {
    partyMod = await import(pathToFileURL(partyPortPath).href);
    rosterMod = await import(pathToFileURL(path.join(REPO_ROOT, 'src', 'party', 'raid', 'RaidRoster.js')).href);
  } catch (err) {
    return {
      module: 'resident_party_port',
      baselineSha: BASELINE_SHA,
      status: 'skipped',
      skipReason: normalizeErrorReason(err),
      cases: [],
    };
  }

  const { createResidentPartyPort } = partyMod;
  const { RaidRoster } = rosterMod;
  const worldId = createWorldId({ deterministicSeed: 'golden_rpp_world_alpha' });
  const roomId = createRoomId({ deterministicSeed: 'golden_rpp_room_alpha' });
  const otherRoomId = createRoomId({ deterministicSeed: 'golden_rpp_room_beta' });
  const epoch = 'epoch_golden_rpp_1';
  const scope = { worldId, roomId, epoch };
  const guestA = createActorId({ deterministicSeed: 'golden_rpp_guest_a' });
  const guestB = createActorId({ deterministicSeed: 'golden_rpp_guest_b' });

  const cases = [];

  // Case 1: Two-phase recruit seat reservation, rival contention block, and commit
  {
    const roster = new RaidRoster({ raidId: `room_${roomId}`, commanderId: guestA });
    const entities = new Map([['npc_scout', { npcId: 'npc_scout', position: { x: 2, y: 0, z: 3 } }]]);
    const sceneAdapter = {
      setFaction: () => ({ ok: true }),
      removeEntity: (id) => {
        const snap = entities.get(id) ?? { npcId: id };
        entities.delete(id);
        return { ok: true, snap };
      },
      restoreEntity: (id, meta) => {
        entities.set(id, { npcId: id, origin: meta?.origin ?? null });
        return { ok: true };
      },
    };
    const port = createResidentPartyPort({
      worldId,
      roomId,
      epoch,
      commanderId: guestA,
      maxPlayers: 4,
      maxCombatCapacity: 24,
      roster,
      entityAdapter: sceneAdapter,
    });
    port.registerPlayer({ actorId: guestA, peerId: 'peer_a' });
    port.registerPlayer({ actorId: guestB, peerId: 'peer_b' });
    const makeCtx = (commandId, actorId, peerId, npcOverrides = {}, scopeOverride = scope) => ({
      commandId,
      scope: scopeOverride,
      actor: { actorId, peerId, position: { x: 0, y: 0, z: 0 }, domainId: SpatialDomainId.OVERWORLD, floorId: 0 },
      npcId: 'npc_scout',
      residentId: null,
      inventoryId: 'npc_scout',
      intent: { v: 1, npcId: 'npc_scout', verb: 'recruit', expectedRevision: 0 },
      npc: {
        npcId: 'npc_scout',
        position: { x: 2, y: 0, z: 3 },
        domainId: SpatialDomainId.OVERWORLD,
        floorId: 0,
        role: 'SUPPORT',
        squadIndex: 0,
        questProtected: false,
        courage: 0.6,
        status: 'active',
        stance: 'NEUTRAL',
        faction: 'neutral',
        recruitable: true,
        ...npcOverrides,
      },
    });

    const prepA = port.prepareRecruit(makeCtx('cmd_rec_a', guestA, 'peer_a'));
    const prepBContend = port.prepareRecruit(makeCtx('cmd_rec_b', guestB, 'peer_b'));
    const commitA = prepA.ok ? prepA.commit() : prepA;
    const crossScopeReject = port.prepareRecruit(makeCtx('cmd_rec_xscope', guestB, 'peer_b', {}, { worldId, roomId: otherRoomId, epoch }));
    const protectedReject = port.prepareRecruit(makeCtx('cmd_rec_prot', guestB, 'peer_b', { questProtected: true }));

    cases.push({
      caseId: 'party_recruit_reserve_contention_commit_and_rejects',
      input: { npcId: 'npc_scout', maxCombatCapacity: 24 },
      expected: {
        prepAOk: prepA.ok,
        rivalContention: { ok: prepBContend.ok, code: prepBContend.code ?? null, reason: prepBContend.reason ?? null },
        commitAOk: commitA.ok,
        crossScopeReject: { ok: crossScopeReject.ok, code: crossScopeReject.code ?? null, reason: crossScopeReject.reason ?? null },
        protectedReject: { ok: protectedReject.ok, code: protectedReject.code ?? null, reason: protectedReject.reason ?? null },
      },
    });
    port.dispose();
  }

  return {
    module: 'resident_party_port',
    baselineSha: BASELINE_SHA,
    status: 'recorded',
    cases,
  };
}

function recordStatusAndDiningFixture() {
  const skey = (worldId, kind, id) => JSON.stringify([worldId, kind, id]);
  const standardDefs = [
    { id: 'food.warm', targets: ['item'], unit: 'gameSec', policy: 'refresh', maxStacks: 1, modifiers: [], tags: ['warm'] },
    { id: 'food.chilled', targets: ['item'], unit: 'gameSec', policy: 'refresh', maxStacks: 1, modifiers: [], tags: ['chilled'] },
    {
      id: 'actor.warmth',
      targets: ['actor'],
      unit: 'gameSec',
      policy: 'refresh',
      maxStacks: 1,
      modifiers: [{ field: 'coldExposure', op: 'mul', value: 0.5 }],
      tags: ['warmth'],
    },
    {
      id: 'actor.cloak_warmth',
      targets: ['actor'],
      unit: 'permanent',
      policy: 'refresh',
      maxStacks: 1,
      modifiers: [{ field: 'coldExposure', op: 'mul', value: 0.5 }],
      tags: ['warmth', 'insulated'],
    },
    {
      id: 'surface.wet',
      targets: ['cell', 'item'],
      unit: 'gameSec',
      policy: 'stack',
      maxStacks: 3,
      modifiers: [{ field: 'moisture', op: 'add', value: 2 }],
      tags: ['wet'],
    },
  ];
  const makeFrame = (gameSec, extra = {}) => ({
    worldId: 'w1',
    authority: 'solo',
    tick: 1,
    gameSec,
    simMs: 16,
    round: 0,
    paused: false,
    phase: 'day',
    hour: 12,
    ...extra,
  });

  const statuses = compileStatuses(standardDefs);
  const cases = [];

  // Case 1: Multi-source buff stacking, selective removal, and idempotent second removal
  {
    const actorKey = skey('w1', 'actor', 'hero');
    const cloakA = skey('w1', 'item', 'cloak_wool');
    const cloakB = skey('w1', 'item', 'cloak_fur');
    const actor = { key: actorKey, kind: 'actor', tags: ['human'], values: { coldExposure: 20, hp: 40 } };
    const frame = makeFrame(100);

    const r1 = statuses.reduce([], [
      { op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.cloak_warmth', sourceKey: cloakA },
      { op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.cloak_warmth', sourceKey: cloakB },
    ], frame);
    const qBoth = statuses.query(actor, r1.rows, frame);

    const r2 = statuses.reduce(r1.rows, [
      { op: 'remove', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.cloak_warmth', sourceKey: cloakA },
    ], frame);
    const qOne = statuses.query(actor, r2.rows, frame);

    const r3 = statuses.reduce(r2.rows, [
      { op: 'remove', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.cloak_warmth', sourceKey: cloakA },
    ], frame);

    cases.push({
      caseId: 'status_multi_source_stack_and_selective_remove',
      input: { initialColdExposure: 20, sources: ['cloak_wool', 'cloak_fur'] },
      expected: {
        bothApplied: {
          ok: r1.ok,
          rowCount: r1.rows.length,
          coldExposure: qBoth.values.coldExposure,
          tags: qBoth.tags,
        },
        afterRemoveWool: {
          ok: r2.ok,
          rowCount: r2.rows.length,
          coldExposure: qOne.values.coldExposure,
          remainingSourceKeys: qOne.active.map((a) => a.sourceKey),
        },
        idempotentSecondRemove: {
          ok: r3.ok,
          changeCount: r3.changes.length,
          rowCount: r3.rows.length,
        },
      },
    });
  }

  // Case 2: WorldClock + ThermalStatus warm dish expiry boundary & pause survival
  {
    const clock = new WorldClock({ totalGameSeconds: 200 });
    const dishEntry = { id: 'c2_dish_ironplate_spicy_salamander_loin' };
    const profile = mealThermalProfile(dishEntry);
    const thermal = startMealTemperature(dishEntry, clock.getTotalGameSeconds());
    const dishKey = skey('w1', 'item', 'dish_1');
    const dishSubject = { key: dishKey, kind: 'item', tags: ['food'], values: {} };
    const stoveKey = skey('w1', 'port', 'hearth:1:output');
    const clockFrame = (simMs = 0) => makeFrame(clock.getTotalGameSeconds(), { paused: clock.isPaused(), simMs });

    const applied = statuses.reduce([], [
      { op: 'apply', targetKey: dishKey, targetKind: 'item', effectId: 'food.warm', sourceKey: stoveKey, durationSec: profile.durationSec },
    ], clockFrame(10));

    const pauseToken = clock.acquirePause('modal', 'inventory');
    clock.tick(7200);
    const duringPause = statuses.reduce(applied.rows, [], clockFrame(9999999));
    pauseToken.release();

    clock.advanceBy(1199, 'exploration');
    const beforeExpiry = statuses.query(dishSubject, duringPause.rows, clockFrame());
    const sampleBefore = sampleMealTemperature(thermal, clock.getTotalGameSeconds(), 5);

    clock.advanceBy(1, 'exploration');
    const atExpiry = statuses.query(dishSubject, duringPause.rows, clockFrame());
    const activeAtExpiry = activeMealTemperature(thermal, clock.getTotalGameSeconds());
    const pruned = statuses.reduce(duringPause.rows, [], clockFrame());
    clock.dispose();

    cases.push({
      caseId: 'status_thermal_expiry_and_pause_survival',
      input: { dishId: dishEntry.id, startGameSec: 200, pauseTicks: 7200, advanceStepsSec: [1199, 1] },
      expected: {
        profile: { kind: profile.kind, durationSec: profile.durationSec },
        expiresAt: applied.rows[0].expiresAt,
        duringPauseChanges: duringPause.changes.length,
        beforeExpiry: {
          activeCount: beforeExpiry.active.length,
          remainingSec: beforeExpiry.active[0].remainingSec,
          tags: beforeExpiry.tags,
          thermalRemainingSec: sampleBefore.remainingSec,
        },
        atExpiry: {
          activeCount: atExpiry.active.length,
          tags: atExpiry.tags,
          activeThermal: activeAtExpiry,
          prunedOperations: pruned.changes.map((c) => c.operation),
          prunedRowCount: pruned.rows.length,
        },
      },
    });
  }

  // Case 3: Stack cap clamping and compileStatuses invalid definition rejection
  {
    const cellKey = skey('w1', 'cell', '0,0');
    const cellSubject = { key: cellKey, kind: 'cell', tags: [], values: { moisture: 0 } };
    const rainKey = skey('w1', 'weather', 'rain');
    const frame = makeFrame(50);
    let rows = [];
    for (let i = 0; i < 4; i += 1) {
      rows = statuses.reduce(rows, [
        { op: 'apply', targetKey: cellKey, targetKind: 'cell', effectId: 'surface.wet', sourceKey: rainKey, durationSec: 60 },
      ], frame).rows;
    }
    const qCapped = statuses.query(cellSubject, rows, frame);

    let invalidDefRejected = false;
    try {
      compileStatuses([
        { id: 'bad.refresh_stacks', targets: ['actor'], unit: 'gameSec', policy: 'refresh', maxStacks: 2, modifiers: [], tags: [] },
      ]);
    } catch {
      invalidDefRejected = true;
    }

    cases.push({
      caseId: 'status_stack_cap_and_invalid_def_reject',
      input: { effectId: 'surface.wet', maxStacks: 3, applyCount: 4 },
      expected: {
        finalStacks: qCapped.active[0].stacks,
        finalMoisture: qCapped.values.moisture,
        invalidDefRejected,
      },
    });
  }

  // Case 4 & 5: ServingTransfer commit, idempotent replay, returnItemId on last portion, and conflict/empty rejects
  {
    const mealCatalog = {
      hasRecipe: (id) => id === 'recipe_salamander_loin',
      hasItem: (id) => id === 'c2_dish_ironplate_spicy_salamander_loin' || id === 'plate_iron',
    };
    const binding = readMealBinding({
      version: 1,
      recipeId: 'recipe_salamander_loin',
      foodItemId: 'c2_dish_ironplate_spicy_salamander_loin',
      portions: 2,
      returnItemId: 'plate_iron',
    }, mealCatalog);
    const receipts = new Map();
    const state = {
      dishUid: 'dish_uid_01',
      ownerId: 'actor_chef',
      tableId: 'table_hearth_01',
      binding,
      remaining: binding.portions,
      revision: 0,
      commands: [],
      receipts,
    };
    const transact = (plan) => {
      const receipt = recordServing(state, plan.command, receipts);
      return { ok: true, receipt };
    };

    const cmd1 = { actorId: 'actor_guest_1', commandId: 'srv_cmd_1', dishUid: 'dish_uid_01', expectedRevision: 0 };
    const firstServe = commitServing({ binding, command: cmd1, state, transact });
    const replayServe = commitServing({ binding, command: cmd1, state, transact });

    const cmd2 = { actorId: 'actor_guest_2', commandId: 'srv_cmd_2', dishUid: 'dish_uid_01', expectedRevision: 1 };
    const secondServe = commitServing({ binding, command: cmd2, state, transact });

    cases.push({
      caseId: 'serving_commit_idempotent_replay_and_return_plate',
      input: { dishUid: 'dish_uid_01', portions: 2, returnItemId: 'plate_iron' },
      expected: {
        validCmd1: validServingCommand(cmd1),
        cmd1Key: servingKey(cmd1),
        firstServe: {
          ok: firstServe.ok,
          remaining: firstServe.receipt.remaining,
          revision: firstServe.receipt.revision,
          returnItemId: firstServe.receipt.returnItemId,
        },
        replayServe: {
          ok: replayServe.ok,
          idempotentReplay: replayServe.idempotentReplay,
          remaining: replayServe.receipt.remaining,
          revision: replayServe.receipt.revision,
        },
        secondServe: {
          ok: secondServe.ok,
          remaining: secondServe.receipt.remaining,
          revision: secondServe.receipt.revision,
          returnItemId: secondServe.receipt.returnItemId,
        },
      },
    });

    const staleRevRes = commitServing({
      binding,
      command: { actorId: 'actor_guest_3', commandId: 'srv_cmd_3', dishUid: 'dish_uid_01', expectedRevision: 0 },
      state,
      transact,
    });
    const emptyDishRes = commitServing({
      binding,
      command: { actorId: 'actor_guest_3', commandId: 'srv_cmd_4', dishUid: 'dish_uid_01', expectedRevision: 2 },
      state,
      transact,
    });
    const cmdConflictRes = commitServing({
      binding,
      command: { actorId: 'actor_guest_1', commandId: 'srv_cmd_1', dishUid: 'dish_uid_other', expectedRevision: 0 },
      state,
      transact,
    });
    const restored = restoreServings([
      {
        dishUid: 'dish_uid_01',
        ownerId: 'actor_chef',
        tableId: 'table_hearth_01',
        dish: { uid: 'dish_uid_01', itemId: binding.foodItemId, recipeId: binding.recipeId },
        binding,
        revision: state.revision,
        commands: state.commands,
      },
    ], (raw) => readMealBinding(raw, mealCatalog));

    cases.push({
      caseId: 'serving_reject_revision_empty_conflict_and_restore',
      input: { dishUid: 'dish_uid_01', currentRevision: state.revision, remaining: state.remaining },
      expected: {
        revisionConflict: staleRevRes,
        dishEmpty: emptyDishRes,
        commandConflict: cmdConflictRes,
        restoredDishRemaining: restored.dishes.get('dish_uid_01').remaining,
        restoredDishRevision: restored.dishes.get('dish_uid_01').revision,
        restoredReceiptCount: restored.receipts.size,
      },
    });
  }

  return {
    module: 'status_and_dining',
    baselineSha: BASELINE_SHA,
    status: 'recorded',
    cases,
  };
}

function recordCreatureActivityMatrixFixture() {
  const familyIds = Object.keys(activityMatrix).sort(compareCodePoint);
  const cases = [];

  // Case 1: Coverage summary across all 49 creature families & vocabulary tables
  const byCohort = { legacy: 0, expansion: 0 };
  const byGroup = { camp: 0, wild: 0, domestic: 0 };
  for (let i = 0; i < familyIds.length; i += 1) {
    const row = activityMatrix[familyIds[i]];
    byCohort[row.cohort] = (byCohort[row.cohort] || 0) + 1;
    byGroup[row.group] = (byGroup[row.group] || 0) + 1;
  }
  cases.push({
    caseId: 'matrix_and_vocabulary_coverage_summary',
    input: { source: 'ActivityMatrix + CreatureVocabulary' },
    expected: {
      familyCount: familyIds.length,
      byCohort,
      byGroup,
      vocabularyCounts: {
        base: Object.keys(creatureVocabulary.base).length,
        conditional: Object.keys(creatureVocabulary.conditional).length,
        variants: Object.keys(creatureVocabulary.variants).length,
        primitives: Object.keys(creatureVocabulary.primitives).length,
        entries: Object.keys(creatureVocabulary.entries).length,
        legacyWrappers: Object.keys(creatureVocabulary.legacyWrappers).length,
      },
    },
  });

  const projectFamilyMapping = (famId) => {
    const row = activityMatrix[famId];
    const projectEntry = (entry) => {
      const vocabEntry = creatureVocabulary.entries[entry.primitive] ?? null;
      return {
        activity: entry.activity,
        primitive: entry.primitive,
        signature: entry.signature,
        triggerKind: entry.trigger.kind,
        vocabCategory: creatureVocabulary.categoryOf(entry.primitive),
        vocabLayer: vocabEntry?.layer ?? null,
        fallbackAction: entry.fallback?.action ?? null,
      };
    };
    return {
      familyId: row.familyId,
      cohort: row.cohort,
      group: row.group,
      social: row.social,
      signatureRoutines: row.routines.filter((r) => r.signature).map(projectEntry),
      signatureReactions: row.reactions.filter((r) => r.signature).map(projectEntry),
    };
  };

  // Case 2: Representative camp families -> emergent action primitives
  const campSample = ['goblin', 'lizardfolk', 'orc', 'boarfolk', 'dragonkin'];
  cases.push({
    caseId: 'camp_families_activity_to_primitives',
    input: { familyIds: campSample },
    expected: campSample.map(projectFamilyMapping),
  });

  // Case 3: Representative wild & domestic families -> emergent action primitives
  const wildDomesticSample = ['wolf', 'bear', 'slime', 'giant_bat', 'cat', 'horse', 'donkey', 'cattle'];
  cases.push({
    caseId: 'wild_and_domestic_families_to_primitives',
    input: { familyIds: wildDomesticSample },
    expected: wildDomesticSample.map(projectFamilyMapping),
  });

  // Case 4: Action aliases and archetype action resolution
  let unknownDeclaredRejected = false;
  try {
    actionsFor('biped', [{ name: 'torso' }], ['nonexistent_pose'], 'goblin');
  } catch (err) {
    unknownDeclaredRejected = err instanceof RangeError;
  }
  cases.push({
    caseId: 'action_aliases_and_archetype_actions',
    input: {
      archetypes: [
        { type: 'biped', id: 'goblin', nodes: ['torso'] },
        { type: 'quadruped', id: 'wolf', nodes: ['tail_0'] },
        { type: 'avian_winged', id: 'sparrow', nodes: ['wing_L'] },
      ],
    },
    expected: {
      baseActionCount: Object.keys(actionNames).length,
      aliases: actionAliases,
      bipedActions: [...actionsFor('biped', [{ name: 'torso' }], undefined, 'goblin')],
      quadrupedWolfActions: [...actionsFor('quadruped', [{ name: 'tail_0' }], undefined, 'wolf')],
      avianWingedActions: [...actionsFor('avian_winged', [{ name: 'wing_L' }], undefined, 'sparrow')],
      unknownDeclaredRejected,
    },
  });

  // Case 5: Unknown action and unknown family rejection
  cases.push({
    caseId: 'vocabulary_reject_unknown_action_and_family',
    input: { unknownAction: 'fly_to_moon', unknownFamily: 'mythic_void_whale' },
    expected: {
      isKnownAction: creatureVocabulary.isKnown('fly_to_moon'),
      unknownCategory: creatureVocabulary.categoryOf('fly_to_moon'),
      unknownFamilyPresent: Object.prototype.hasOwnProperty.call(activityMatrix, 'mythic_void_whale'),
    },
  });

  return {
    module: 'creature_activity_matrix',
    baselineSha: BASELINE_SHA,
    status: 'recorded',
    cases,
  };
}

function tryReadExistingRecordedFixture(filePath, expectedModule) {
  if (!fs.existsSync(filePath)) return null;
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === 'object' &&
      parsed.module === expectedModule &&
      parsed.status === 'recorded' &&
      Array.isArray(parsed.cases) &&
      parsed.cases.length > 0
    ) {
      return { raw, parsed };
    }
  } catch {
    return null;
  }
  return null;
}

export function normalizeGoldenSuite(payload, { includeEnvelopeMeta = true } = {}) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('Golden suite payload must be a JSON object');
  }
  const moduleName = payload.module;
  if (typeof moduleName !== 'string' || moduleName.trim().length === 0) {
    throw new Error('Golden suite missing non-empty module name');
  }
  const status = payload.status;
  if (status !== 'recorded' && status !== 'skipped') {
    throw new Error(`Golden suite '${moduleName}' has unsupported status '${status}'`);
  }
  if (!Array.isArray(payload.cases)) {
    throw new Error(`Golden suite '${moduleName}' cases must be an array`);
  }
  if (status === 'recorded') {
    if (payload.cases.length === 0) {
      throw new Error(`Golden suite '${moduleName}' is recorded but has zero cases`);
    }
    const seenIds = new Set();
    for (let i = 0; i < payload.cases.length; i += 1) {
      const entry = payload.cases[i];
      const cid = entry && (entry.caseId ?? entry.case_id);
      if (typeof cid !== 'string' || cid.trim().length === 0) {
        throw new Error(`Golden suite '${moduleName}' case[${i}] missing non-empty caseId`);
      }
      if (seenIds.has(cid)) {
        throw new Error(`Golden suite '${moduleName}' has duplicate caseId '${cid}'`);
      }
      seenIds.add(cid);
      if (entry.expected === undefined || entry.expected === null) {
        throw new Error(`Golden suite '${moduleName}' case '${cid}' missing expected payload`);
      }
    }
  } else if (payload.cases.length > 0) {
    throw new Error(`Golden suite '${moduleName}' is skipped and must have 0 cases`);
  }

  const source = payload.source ?? GOLDEN_MODULE_SOURCES[moduleName] ?? `native:${moduleName}`;
  const version = payload.version ?? GOLDEN_SCHEMA_VERSION;
  const base = {
    baselineSha: payload.baselineSha ?? BASELINE_SHA,
    module: moduleName,
    status,
    cases: payload.cases,
    ...(payload.skipReason ? { skipReason: payload.skipReason } : {}),
  };
  if (includeEnvelopeMeta) {
    return {
      ...base,
      source,
      version,
    };
  }
  return base;
}

export async function recordGoldenTraces({
  outDir = DEFAULT_OUT_DIR,
  preserveRecorded = true,
  includeEnvelopeMeta = false,
} = {}) {
  const resolvedOutDir = path.resolve(outDir);
  fs.mkdirSync(resolvedOutDir, { recursive: true });

  const fixtures = [
    ['resident_protocol.json', recordResidentProtocolFixture()],
    ['launch_policy.json', await recordLaunchPolicyFixture()],
    ['resident_stream.json', recordResidentStreamFixture()],
    ['warfront_boundary.json', recordWarfrontBoundaryFixture()],
    ['detail_regression.json', recordDetailRegressionFixture()],
    ['fluid_container_ref.json', recordFluidContainerRefFixture()],
    ['evolution_and_roles.json', recordEvolutionAndRolesFixture()],
    ['profession_roster.json', recordProfessionRosterFixture()],
    ['resident_trade_port.json', recordResidentTradePortFixture()],
    ['resident_party_port.json', await recordResidentPartyPortFixture()],
    ['status_and_dining.json', recordStatusAndDiningFixture()],
    ['creature_activity_matrix.json', recordCreatureActivityMatrixFixture()],
  ];

  const manifest = [];
  for (let i = 0; i < fixtures.length; i += 1) {
    const [filename, rawPayload] = fixtures[i];
    const source = GOLDEN_MODULE_SOURCES[rawPayload.module] ?? `native:${rawPayload.module}`;
    const version = GOLDEN_SCHEMA_VERSION;
    const filePath = path.join(resolvedOutDir, filename);
    if (preserveRecorded && rawPayload.status === 'skipped') {
      const existing = tryReadExistingRecordedFixture(filePath, rawPayload.module);
      if (existing) {
        manifest.push({
          filename,
          module: existing.parsed.module,
          source: existing.parsed.source ?? source,
          version: existing.parsed.version ?? version,
          status: existing.parsed.status,
          caseCount: existing.parsed.cases.length,
          sha256: sha256Hex(existing.raw),
          preserved: true,
        });
        continue;
      }
    }
    const payload = normalizeGoldenSuite(rawPayload, { includeEnvelopeMeta });
    const jsonText = serializeCanonicalJson(payload);
    fs.writeFileSync(filePath, jsonText, 'utf8');
    manifest.push({
      filename,
      module: payload.module,
      source,
      version,
      status: payload.status,
      caseCount: payload.cases.length,
      sha256: sha256Hex(jsonText),
      ...(payload.skipReason ? { skipReason: payload.skipReason } : {}),
    });
  }

  return manifest;
}

function parseCliArgs(argv) {
  let outDir = DEFAULT_OUT_DIR;
  let preserveRecorded = true;
  let includeEnvelopeMeta = false;
  let jsonOutput = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--out') {
      const next = argv[i + 1];
      if (!next) {
        throw new Error('Missing value for --out');
      }
      outDir = path.resolve(process.cwd(), next);
      i += 1;
    } else if (arg.startsWith('--out=')) {
      const val = arg.slice('--out='.length);
      if (!val) {
        throw new Error('Missing value for --out=');
      }
      outDir = path.resolve(process.cwd(), val);
    } else if (arg === '--preserve-recorded') {
      preserveRecorded = true;
    } else if (arg === '--no-preserve-recorded') {
      preserveRecorded = false;
    } else if (arg === '--envelope' || arg === '--with-meta') {
      includeEnvelopeMeta = true;
    } else if (arg === '--json') {
      jsonOutput = true;
    }
  }
  return { outDir, preserveRecorded, includeEnvelopeMeta, jsonOutput };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMain) {
  const { outDir, preserveRecorded, includeEnvelopeMeta, jsonOutput } = parseCliArgs(process.argv.slice(2));
  const manifest = await recordGoldenTraces({ outDir, preserveRecorded, includeEnvelopeMeta });
  if (jsonOutput) {
    process.stdout.write(`${JSON.stringify({ baselineSha: BASELINE_SHA, version: GOLDEN_SCHEMA_VERSION, fixtures: manifest }, null, 2)}\n`);
  } else {
    for (let i = 0; i < manifest.length; i += 1) {
      const row = manifest[i];
      const extra = row.preserved
        ? ' (preserved existing recorded)'
        : (row.skipReason ? ` (${row.skipReason})` : '');
      process.stdout.write(
        `${row.filename}: status=${row.status} cases=${row.caseCount} sha256=${row.sha256}${extra}\n`
      );
    }
  }
}
