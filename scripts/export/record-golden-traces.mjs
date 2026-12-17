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
  createRoomId,
  createWorldId,
} from '../../src/core/IdentityIds.js';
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

export async function recordGoldenTraces({ outDir = DEFAULT_OUT_DIR } = {}) {
  const resolvedOutDir = path.resolve(outDir);
  fs.mkdirSync(resolvedOutDir, { recursive: true });

  const fixtures = [
    ['resident_protocol.json', recordResidentProtocolFixture()],
    ['launch_policy.json', await recordLaunchPolicyFixture()],
    ['resident_stream.json', recordResidentStreamFixture()],
    ['warfront_boundary.json', recordWarfrontBoundaryFixture()],
    ['detail_regression.json', recordDetailRegressionFixture()],
    ['fluid_container_ref.json', recordFluidContainerRefFixture()],
  ];

  const manifest = [];
  for (let i = 0; i < fixtures.length; i += 1) {
    const [filename, payload] = fixtures[i];
    const jsonText = serializeCanonicalJson(payload);
    const filePath = path.join(resolvedOutDir, filename);
    fs.writeFileSync(filePath, jsonText, 'utf8');
    manifest.push({
      filename,
      module: payload.module,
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
    }
  }
  return { outDir };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMain) {
  const { outDir } = parseCliArgs(process.argv.slice(2));
  const manifest = await recordGoldenTraces({ outDir });
  for (let i = 0; i < manifest.length; i += 1) {
    const row = manifest[i];
    const extra = row.skipReason ? ` (${row.skipReason})` : '';
    process.stdout.write(
      `${row.filename}: status=${row.status} cases=${row.caseCount} sha256=${row.sha256}${extra}\n`
    );
  }
}
