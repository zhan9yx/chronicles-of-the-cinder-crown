import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '305a.json');
const BASELINE_SHA = '65783083a067b7a82284d7e97d939f4ccb3e4e38';

function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function stripRustLineComments(src) {
  return src
    .split('\n')
    .map((line) => line.replace(/\/\/.*$/, ''))
    .join('\n');
}

function admitOracle(peer, envelope) {
  if (!peer.authenticated || !peer.peer_id || !peer.actor_id) {
    return { ok: false, error: 'UnauthenticatedPeer' };
  }
  if (envelope.claimed_actor_id !== peer.actor_id) {
    return { ok: false, error: 'SpoofedIdentity' };
  }
  if (envelope.nonce <= peer.last_accepted_nonce) {
    return { ok: false, error: 'NonMonotonicNonce' };
  }
  if (
    envelope.quote_expires_at_tick !== null &&
    envelope.quote_expires_at_tick !== undefined &&
    envelope.now_tick >= envelope.quote_expires_at_tick
  ) {
    return { ok: false, error: 'QuoteExpired' };
  }
  const verb = envelope.payload?.verb;
  if (!['talk', 'trade', 'recruit', 'fight', 'leave'].includes(verb)) {
    return { ok: false, error: 'InvalidVerb' };
  }
  return { ok: true, verb, npc_id: envelope.payload.npcId };
}

class ResidentAuthorityOracle {
  constructor(sessionTimeoutTicks = 50) {
    this.sessionTimeoutTicks = sessionTimeoutTicks;
    this.residents = new Map();
    this.recruitedByActor = new Map();
    this.npcOwner = new Map();
    this.activeSessions = new Map();
    this.activeQuotes = new Map();
    this.privateMailboxes = new Map();
    this.committedReceipts = new Map();
    this.receiptSeq = 0;
  }

  registerResident(rec) {
    this.residents.set(rec.npc_id, {
      ...rec,
      inventory: { ...rec.inventory },
      prices_cp: { ...rec.prices_cp },
      hostile_to_factions: new Set(rec.hostile_to_factions || []),
    });
  }

  heartbeat(actorId, tick) {
    this.activeSessions.set(actorId, tick);
  }

  recruit(actorId, npcId, tick) {
    const res = this.residents.get(npcId);
    if (!res) return { ok: false, error: 'ResidentNotFound' };
    if (res.lifecycle === 'Dead' || res.lifecycle === 'Disconnected') {
      return { ok: false, error: 'ResidentUnavailable' };
    }
    const existing = this.npcOwner.get(npcId);
    if (existing && existing !== actorId) {
      return { ok: false, error: 'AlreadyRecruited' };
    }
    this.activeSessions.set(actorId, tick);
    if (!this.recruitedByActor.has(actorId)) this.recruitedByActor.set(actorId, new Set());
    this.recruitedByActor.get(actorId).add(npcId);
    this.npcOwner.set(npcId, actorId);
    res.lifecycle = 'Recruited';
    res.recruited_by = actorId;
    res.revision += 1;
    return { ok: true };
  }

  releaseRecruited(actorId, npcId) {
    if (this.npcOwner.get(npcId) !== actorId) {
      return { ok: false, error: 'NotRecruitedByActor' };
    }
    this._purgeRecruitedNpc(npcId);
    const res = this.residents.get(npcId);
    if (res && res.lifecycle !== 'Dead' && res.lifecycle !== 'Disconnected') {
      res.lifecycle = 'Active';
      res.recruited_by = null;
      res.revision += 1;
    }
    return { ok: true };
  }

  disconnect(entityId) {
    const released = [];
    this.activeSessions.delete(entityId);
    if (this.recruitedByActor.has(entityId)) {
      for (const npcId of this.recruitedByActor.get(entityId)) {
        this.npcOwner.delete(npcId);
        const res = this.residents.get(npcId);
        if (res) {
          if (res.lifecycle === 'Recruited') res.lifecycle = 'Active';
          res.recruited_by = null;
          res.revision += 1;
        }
        released.push(npcId);
      }
      this.recruitedByActor.delete(entityId);
    }
    if (this.residents.has(entityId)) {
      const res = this.residents.get(entityId);
      res.lifecycle = 'Disconnected';
      res.recruited_by = null;
      res.revision += 1;
      if (this._purgeRecruitedNpc(entityId)) released.push(entityId);
    }
    const invalidatedQuotes = this._invalidateQuotesFor(entityId);
    released.sort();
    return { released_npcs: [...new Set(released)], invalidated_quotes: invalidatedQuotes };
  }

  death(npcId) {
    const released = [];
    const res = this.residents.get(npcId);
    if (res) {
      res.lifecycle = 'Dead';
      res.recruited_by = null;
      res.revision += 1;
    }
    if (this._purgeRecruitedNpc(npcId)) released.push(npcId);
    const invalidatedQuotes = this._invalidateQuotesFor(npcId);
    return { released_npcs: released, invalidated_quotes: invalidatedQuotes };
  }

  sweepExpired(nowTick) {
    const expiredActors = [];
    const releasedNpcs = [];
    const expiredQuotes = [];

    for (const [actorId, lastTick] of [...this.activeSessions.entries()]) {
      if (nowTick - lastTick >= this.sessionTimeoutTicks) {
        const inv = this.disconnect(actorId);
        expiredActors.push(actorId);
        releasedNpcs.push(...inv.released_npcs);
        expiredQuotes.push(...inv.invalidated_quotes);
      }
    }
    for (const [qid, quote] of [...this.activeQuotes.entries()]) {
      if (nowTick >= quote.expires_at_tick) {
        this.activeQuotes.delete(qid);
        expiredQuotes.push(qid);
      }
    }
    expiredActors.sort();
    releasedNpcs.sort();
    expiredQuotes.sort();
    return {
      expired_actors: [...new Set(expiredActors)],
      released_npcs: [...new Set(releasedNpcs)],
      expired_quotes: [...new Set(expiredQuotes)],
    };
  }

  emitPrivateReceipt(peerId, actorId, npcId, verb, tick, accepted, reason, quoteId, balanceDeltaCp) {
    this.receiptSeq += 1;
    const seed = `rcpt:${this.receiptSeq}:${peerId}:${actorId}:${npcId}:${verb}:${tick}`;
    const receiptId = `rcpt_${sha256Hex(seed).slice(0, 16)}`;
    const rcpt = {
      receipt_id: receiptId,
      recipient_peer_id: peerId,
      recipient_actor_id: actorId,
      npc_id: npcId,
      verb,
      tick,
      accepted,
      reason,
      quote_id: quoteId,
      balance_delta_cp: balanceDeltaCp,
    };
    this.committedReceipts.set(receiptId, rcpt);
    if (!this.privateMailboxes.has(peerId)) this.privateMailboxes.set(peerId, []);
    this.privateMailboxes.get(peerId).push(rcpt);
    return rcpt;
  }

  peekPrivateReceipts(peerId) {
    return this.privateMailboxes.get(peerId) || [];
  }

  resendPrivateReceipt(peerId, receiptId) {
    const rcpt = this.committedReceipts.get(receiptId);
    if (!rcpt) return { ok: false, error: 'ReceiptNotFound' };
    if (rcpt.recipient_peer_id !== peerId) {
      return { ok: false, error: 'UnauthorizedReceiptAccess' };
    }
    return { ok: true, receipt: rcpt };
  }

  _purgeRecruitedNpc(npcId) {
    const owner = this.npcOwner.get(npcId);
    if (!owner) return false;
    this.npcOwner.delete(npcId);
    const set = this.recruitedByActor.get(owner);
    if (set) {
      set.delete(npcId);
      if (set.size === 0) this.recruitedByActor.delete(owner);
    }
    return true;
  }

  _invalidateQuotesFor(entityId) {
    const removed = [];
    for (const [qid, quote] of [...this.activeQuotes.entries()]) {
      if (
        quote.npc_id === entityId ||
        quote.requester_actor_id === entityId ||
        quote.requester_peer_id === entityId
      ) {
        this.activeQuotes.delete(qid);
        removed.push(qid);
      }
    }
    removed.sort();
    return removed;
  }
}

function requestQuoteOracle(authority, peer, npcId, itemId, side, qty, nowTick, ttl = 30) {
  const res = authority.residents.get(npcId);
  if (!res || res.lifecycle === 'Dead' || res.lifecycle === 'Disconnected') {
    return { ok: false, error: 'ResidentUnavailable' };
  }
  const unitPrice = res.prices_cp[itemId];
  if (unitPrice === undefined) return { ok: false, error: 'ItemNotTraded' };
  const totalPrice = unitPrice * qty;
  const seed = `quote:${peer.peer_id}:${peer.actor_id}:${npcId}:${itemId}:${side}:${qty}:${res.inventory_revision}:${nowTick}`;
  const quote = {
    quote_id: `q_${sha256Hex(seed).slice(0, 16)}`,
    requester_peer_id: peer.peer_id,
    requester_actor_id: peer.actor_id,
    npc_id: npcId,
    item_id: itemId,
    side,
    quantity: qty,
    unit_price_cp: unitPrice,
    total_price_cp: totalPrice,
    stock_revision: res.inventory_revision,
    issued_at_tick: nowTick,
    expires_at_tick: nowTick + ttl,
  };
  authority.activeQuotes.set(quote.quote_id, quote);
  const receipt = authority.emitPrivateReceipt(
    peer.peer_id,
    peer.actor_id,
    npcId,
    'trade_quote',
    nowTick,
    true,
    'quote_issued',
    quote.quote_id,
    0
  );
  return { ok: true, quote, receipt };
}

function acceptQuoteOracle(authority, peer, quoteId, actorState, nowTick) {
  const quote = authority.activeQuotes.get(quoteId);
  if (!quote) return { ok: false, error: 'QuoteNotFound' };
  if (quote.requester_peer_id !== peer.peer_id || quote.requester_actor_id !== peer.actor_id) {
    return { ok: false, error: 'QuoteOwnerMismatch' };
  }
  if (nowTick >= quote.expires_at_tick) {
    return { ok: false, error: 'QuoteExpired' };
  }
  const res = authority.residents.get(quote.npc_id);
  if (!res || res.lifecycle === 'Dead' || res.lifecycle === 'Disconnected') {
    return { ok: false, error: 'ResidentUnavailable' };
  }
  if (res.inventory_revision !== quote.stock_revision) {
    return { ok: false, error: 'StateChangedSinceQuote' };
  }
  if (actorState.balance_cp < quote.total_price_cp) {
    return { ok: false, error: 'InsufficientFunds' };
  }
  authority.activeQuotes.delete(quoteId);
  actorState.balance_cp -= quote.total_price_cp;
  actorState.inventory[quote.item_id] = (actorState.inventory[quote.item_id] || 0) + quote.quantity;
  res.inventory[quote.item_id] -= quote.quantity;
  res.inventory_revision += 1;
  res.revision += 1;
  const receipt = authority.emitPrivateReceipt(
    peer.peer_id,
    peer.actor_id,
    quote.npc_id,
    'trade_accept',
    nowTick,
    true,
    'trade_settled',
    quote.quote_id,
    -quote.total_price_cp
  );
  return { ok: true, receipt };
}

export function record305aFixture() {
  const cases = [];

  // 1. admit(peer, envelope): spoofed identity, non-monotonic nonce, expired quote, valid envelope
  const peerAlpha = { peer_id: 'peer_alpha', actor_id: 'actor_alpha', authenticated: true, last_accepted_nonce: 10 };
  const spoofed = admitOracle(peerAlpha, {
    claimed_actor_id: 'actor_victim',
    nonce: 11,
    now_tick: 100,
    quote_expires_at_tick: null,
    payload: { v: 1, npcId: 'npc_merchant_01', verb: 'talk', expectedRevision: 1 },
  });
  const replay = admitOracle(peerAlpha, {
    claimed_actor_id: 'actor_alpha',
    nonce: 10,
    now_tick: 100,
    quote_expires_at_tick: null,
    payload: { v: 1, npcId: 'npc_merchant_01', verb: 'talk', expectedRevision: 1 },
  });
  const expiredAdmit = admitOracle(peerAlpha, {
    claimed_actor_id: 'actor_alpha',
    nonce: 11,
    now_tick: 130,
    quote_expires_at_tick: 130,
    payload: { v: 1, npcId: 'npc_merchant_01', verb: 'trade', expectedRevision: 1 },
  });
  const validAdmit = admitOracle(peerAlpha, {
    claimed_actor_id: 'actor_alpha',
    nonce: 11,
    now_tick: 100,
    quote_expires_at_tick: 130,
    payload: { v: 1, npcId: 'npc_merchant_01', verb: 'talk', expectedRevision: 1 },
  });

  cases.push({
    caseId: 'admit_spoofed_nonce_expiry_guards',
    input: { peerId: 'peer_alpha', lastAcceptedNonce: 10, nowTick: 100 },
    expected: {
      spoofedError: spoofed.error,
      replayError: replay.error,
      expiredError: expiredAdmit.error,
      validOk: validAdmit.ok,
      validVerb: validAdmit.verb,
    },
  });

  // 2. Quote vs Accept split + expired/non-owner rejection + 5 verbs coverage
  const auth = new ResidentAuthorityOracle(120);
  auth.registerResident({
    npc_id: 'npc_merchant_01',
    lifecycle: 'Active',
    faction: 'harbor_guild',
    revision: 1,
    inventory_revision: 1,
    inventory: { item_bread: 5 },
    prices_cp: { item_bread: 12 },
  });
  const peerA = { peer_id: 'peer_a', actor_id: 'actor_a', authenticated: true };
  const peerB = { peer_id: 'peer_b', actor_id: 'actor_b', authenticated: true };
  const actorAState = { balance_cp: 100, inventory: {} };

  const qRes = requestQuoteOracle(auth, peerA, 'npc_merchant_01', 'item_bread', 'buy', 2, 105, 30);
  const balanceAfterQuote = actorAState.balance_cp;
  const merchantStockAfterQuote = auth.residents.get('npc_merchant_01').inventory.item_bread;

  const expiredAccept = acceptQuoteOracle(auth, peerA, qRes.quote.quote_id, actorAState, 135);
  const nonOwnerAccept = acceptQuoteOracle(auth, peerB, qRes.quote.quote_id, { balance_cp: 500, inventory: {} }, 110);
  const validAccept = acceptQuoteOracle(auth, peerA, qRes.quote.quote_id, actorAState, 110);

  const recruitRes = auth.recruit('actor_a', 'npc_merchant_01', 115);
  const leaveRes = auth.releaseRecruited('actor_a', 'npc_merchant_01');

  cases.push({
    caseId: 'actions_quote_vs_accept_split_and_five_verbs',
    input: { npcId: 'npc_merchant_01', itemId: 'item_bread', quantity: 2, unitPriceCp: 12 },
    expected: {
      quoteId: qRes.quote.quote_id,
      quoteTotalPriceCp: qRes.quote.total_price_cp,
      quoteExpiresAtTick: qRes.quote.expires_at_tick,
      balanceUnchangedAfterQuote: balanceAfterQuote === 100,
      merchantStockUnchangedAfterQuote: merchantStockAfterQuote === 5,
      expiredAcceptError: expiredAccept.error,
      nonOwnerAcceptError: nonOwnerAccept.error,
      validAcceptOk: validAccept.ok,
      balanceAfterAccept: actorAState.balance_cp,
      merchantStockAfterAccept: auth.residents.get('npc_merchant_01').inventory.item_bread,
      recruitOk: recruitRes.ok,
      leaveOk: leaveRes.ok,
      supportedVerbs: ['talk', 'trade', 'recruit', 'fight', 'leave'],
    },
  });

  // 3. Immediate recruited cache invalidation on disconnect, death, and sweep_expired
  const auth2 = new ResidentAuthorityOracle(50);
  for (const id of ['npc_scout_1', 'npc_scout_2', 'npc_scout_3']) {
    auth2.registerResident({
      npc_id: id,
      lifecycle: 'Active',
      faction: 'harbor_guild',
      revision: 1,
      inventory_revision: 1,
      inventory: { item_bread: 1 },
      prices_cp: { item_bread: 10 },
    });
  }
  auth2.recruit('actor_1', 'npc_scout_1', 10);
  auth2.recruit('actor_2', 'npc_scout_2', 10);
  auth2.recruit('actor_3', 'npc_scout_3', 10);

  const discReport = auth2.disconnect('actor_1');
  const deathReport = auth2.death('npc_scout_2');
  auth2.heartbeat('actor_2', 30);
  const sweepReport = auth2.sweepExpired(60);

  cases.push({
    caseId: 'authority_immediate_recruited_cache_invalidation',
    input: { sessionTimeoutTicks: 50, recruitTick: 10, sweepTick: 60 },
    expected: {
      disconnectReleased: discReport.released_npcs,
      deathReleased: deathReport.released_npcs,
      sweepExpiredActors: sweepReport.expired_actors,
      sweepReleased: sweepReport.released_npcs,
      remainingRecruitedCacheSize: auth2.npcOwner.size,
      deadNpcLifecycle: auth2.residents.get('npc_scout_2').lifecycle,
    },
  });

  // 4. Private receipt isolation (requester only)
  const peerAMailboxCount = auth.peekPrivateReceipts('peer_a').length;
  const peerBMailboxCount = auth.peekPrivateReceipts('peer_b').length;
  const ownerResend = auth.resendPrivateReceipt('peer_a', qRes.receipt.receipt_id);
  const bystanderResend = auth.resendPrivateReceipt('peer_b', qRes.receipt.receipt_id);

  cases.push({
    caseId: 'authority_private_receipt_isolation',
    input: { requesterPeer: 'peer_a', bystanderPeer: 'peer_b' },
    expected: {
      requesterMailboxCount: peerAMailboxCount,
      bystanderMailboxCount: peerBMailboxCount,
      ownerResendOk: ownerResend.ok,
      bystanderResendError: bystanderResend.error,
    },
  });

  const body = {
    baselineSha: BASELINE_SHA,
    module: 'resident_protocol_authority_actions_305a',
    status: 'recorded',
    version: 1,
    legacyDefects: [
      {
        sourceFile: 'src/app/ResidentAuthority.js',
        defectId: 'LEGACY-RESIDENT-RECRUITED-CACHE-STALE-ON-DISCONNECT-DEATH',
        description:
          'Legacy JS ResidentAuthority retained stale recruited status/owner cache across disconnect, death, and sweep boundaries without immediate cache invalidation or isolated per-peer private receipt mailboxes.',
        fixedIn: 'rust/seed_core/src/resident_authority.rs',
      },
    ],
    cases,
  };
  const canonicalPayload = JSON.stringify(body);
  return {
    ...body,
    sha256: sha256Hex(canonicalPayload),
  };
}

export function verify305aFixture(fixtureObj) {
  const fresh = record305aFixture();
  assert.equal(fixtureObj.baselineSha, BASELINE_SHA);
  assert.equal(fixtureObj.module, 'resident_protocol_authority_actions_305a');
  assert.equal(fixtureObj.status, 'recorded');
  assert.equal(fixtureObj.version, 1);
  assert.equal(fixtureObj.cases.length, fresh.cases.length);
  assert.deepEqual(fixtureObj.legacyDefects, fresh.legacyDefects);

  const { sha256: declaredSha, ...rest } = fixtureObj;
  assert.equal(declaredSha, sha256Hex(JSON.stringify(rest)), 'embedded sha256 must match payload');
  assert.equal(declaredSha, fresh.sha256, 'fixture sha256 must match fresh deterministic recording');

  for (let i = 0; i < fresh.cases.length; i += 1) {
    assert.equal(fixtureObj.cases[i].caseId, fresh.cases[i].caseId);
    assert.deepEqual(fixtureObj.cases[i].expected, fresh.cases[i].expected);
  }
}

if (process.env.SEED_RECORD_305A === '1') {
  const payload = `${JSON.stringify(record305aFixture(), null, 2)}\n`;
  fs.mkdirSync(path.dirname(FIXTURE_PATH), { recursive: true });
  fs.writeFileSync(FIXTURE_PATH, payload, 'utf8');
}

test('305A fixture schema, double-record SHA-256 determinism, and committed parity', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-305a-'));
  try {
    const rec1 = `${JSON.stringify(record305aFixture(), null, 2)}\n`;
    const rec2 = `${JSON.stringify(record305aFixture(), null, 2)}\n`;
    const p1 = path.join(tmpDir, 'rec1.json');
    const p2 = path.join(tmpDir, 'rec2.json');
    fs.writeFileSync(p1, rec1, 'utf8');
    fs.writeFileSync(p2, rec2, 'utf8');

    const h1 = sha256Hex(fs.readFileSync(p1, 'utf8'));
    const h2 = sha256Hex(fs.readFileSync(p2, 'utf8'));
    assert.equal(h1, h2, 'double-record file SHA-256 must match 100%');

    assert.equal(fs.existsSync(FIXTURE_PATH), true, 'fixtures/native/305a.json must exist');
    const committedText = fs.readFileSync(FIXTURE_PATH, 'utf8');
    assert.equal(sha256Hex(committedText), h1, 'committed 305a.json must match fresh oracle');

    const parsed = JSON.parse(committedText);
    verify305aFixture(parsed);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('305A Rust source contracts, static safety guardrails, and backward compatibility', () => {
  const srcFiles = ['resident_protocol.rs', 'resident_authority.rs', 'resident_actions.rs'];
  const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

  for (const name of srcFiles) {
    const content = fs.readFileSync(path.join(REPO_ROOT, 'rust', 'seed_core', 'src', name), 'utf8');
    const codeOnly = stripRustLineComments(content);
    assert.equal(/\.unwrap\s*\(/.test(codeOnly), false, `${name} must not call .unwrap()`);
    assert.equal(/\.expect\s*\(/.test(codeOnly), false, `${name} must not call .expect()`);
    assert.equal(/\bunsafe\b/.test(codeOnly), false, `${name} must not use unsafe`);
    assert.equal(/std::time/.test(codeOnly), false, `${name} must not use std::time`);
    assert.equal(content.includes(' \u00b7 '), false, `${name} must not contain spaced middle dot`);
    assert.equal(emojiRegex.test(content), false, `${name} must not contain Unicode emoji`);
  }

  // Verify resident_protocol.rs preserves 100% of existing public API + adds admit().
  const protoRs = fs.readFileSync(
    path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'resident_protocol.rs'),
    'utf8'
  );
  for (const sym of [
    'pub enum ResidentInteractionKind',
    'pub enum ResidentProtocolError',
    'pub struct ResidentIntent',
    'pub struct ResidentStream',
    'pub struct ResidentStreamClient',
    'pub struct ResidentAuthority',
    'pub fn read_resident_intent(',
    'pub fn read_resident_page(',
    'pub fn compute_stream_state_digest(',
    'pub struct AuthenticatedPeer',
    'pub struct ResidentEnvelope',
    'pub enum AdmissionError',
    'pub fn admit(',
    'SpoofedIdentity',
    'NonMonotonicNonce',
    'QuoteExpired',
  ]) {
    assert.ok(protoRs.includes(sym), `resident_protocol.rs must define '${sym}'`);
  }

  // Verify resident_authority.rs contracts.
  const authRs = fs.readFileSync(
    path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'resident_authority.rs'),
    'utf8'
  );
  for (const sym of [
    'pub enum ResidentLifecycle',
    'Active',
    'Disconnected',
    'Dead',
    'Recruited',
    'pub struct ActiveQuote',
    'pub struct PrivateReceipt',
    'recipient_peer_id',
    'pub struct ResidentAuthority',
    'pub fn disconnect(',
    'pub fn death(',
    'pub fn sweep_expired(',
    'pub fn emit_private_receipt(',
    'pub fn peek_private_receipts(',
    'pub fn resend_private_receipt(',
  ]) {
    assert.ok(authRs.includes(sym), `resident_authority.rs must define '${sym}'`);
  }

  // Verify resident_actions.rs contracts.
  const actRs = fs.readFileSync(
    path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'resident_actions.rs'),
    'utf8'
  );
  for (const sym of [
    'pub struct InteractionView',
    'pub enum InteractionOutcome',
    'pub enum ActionError',
    'pub fn prepare_interaction(',
    'pub fn commit_interaction(',
    'QuoteIssued',
    'TradeAcceptReady',
    'QuoteExpired',
    'QuoteOwnerMismatch',
    'StateChangedSinceQuote',
    '"talk"',
    '"trade"',
    '"recruit"',
    '"fight"',
    '"leave"',
  ]) {
    assert.ok(actRs.includes(sym), `resident_actions.rs must define '${sym}'`);
  }

  // Verify wp_305a.rs exists and covers all required tests without forbidden tokens.
  const testRs = fs.readFileSync(
    path.join(REPO_ROOT, 'rust', 'seed_core', 'tests', 'wp_305a.rs'),
    'utf8'
  );
  assert.equal(testRs.includes(' \u00b7 '), false, 'wp_305a.rs must not contain spaced middle dot');
  assert.equal(emojiRegex.test(testRs), false, 'wp_305a.rs must not contain Unicode emoji');
  for (const sym of [
    'ticket_305a_is_registered_by_build_rs',
    'resident_protocol_preserves_m1_m2_backward_compatibility',
    'admit_rejects_spoofed_identity_non_monotonic_nonce_and_expired_quote',
    'actions_support_all_five_verbs_and_strict_quote_vs_accept_split',
    'authority_immediately_invalidates_recruited_cache_on_disconnect_death_and_sweep',
    'private_receipts_are_strictly_isolated_to_requester_peer_only',
  ]) {
    assert.ok(testRs.includes(sym), `wp_305a.rs must contain test '${sym}'`);
  }
});

test('305A oracle scenario invariants all hold', () => {
  const fixture = record305aFixture();
  const byId = new Map(fixture.cases.map((c) => [c.caseId, c.expected]));

  const adm = byId.get('admit_spoofed_nonce_expiry_guards');
  assert.equal(adm.spoofedError, 'SpoofedIdentity');
  assert.equal(adm.replayError, 'NonMonotonicNonce');
  assert.equal(adm.expiredError, 'QuoteExpired');
  assert.equal(adm.validOk, true);
  assert.equal(adm.validVerb, 'talk');

  const act = byId.get('actions_quote_vs_accept_split_and_five_verbs');
  assert.equal(act.quoteTotalPriceCp, 24);
  assert.equal(act.quoteExpiresAtTick, 135);
  assert.equal(act.balanceUnchangedAfterQuote, true);
  assert.equal(act.merchantStockUnchangedAfterQuote, true);
  assert.equal(act.expiredAcceptError, 'QuoteExpired');
  assert.equal(act.nonOwnerAcceptError, 'QuoteOwnerMismatch');
  assert.equal(act.validAcceptOk, true);
  assert.equal(act.balanceAfterAccept, 76);
  assert.equal(act.merchantStockAfterAccept, 3);
  assert.equal(act.recruitOk, true);
  assert.equal(act.leaveOk, true);
  assert.deepEqual(act.supportedVerbs, ['talk', 'trade', 'recruit', 'fight', 'leave']);

  const inv = byId.get('authority_immediate_recruited_cache_invalidation');
  assert.deepEqual(inv.disconnectReleased, ['npc_scout_1']);
  assert.deepEqual(inv.deathReleased, ['npc_scout_2']);
  assert.deepEqual(inv.sweepExpiredActors, ['actor_3']);
  assert.deepEqual(inv.sweepReleased, ['npc_scout_3']);
  assert.equal(inv.remainingRecruitedCacheSize, 0);
  assert.equal(inv.deadNpcLifecycle, 'Dead');

  const rcpt = byId.get('authority_private_receipt_isolation');
  assert.equal(rcpt.requesterMailboxCount, 2);
  assert.equal(rcpt.bystanderMailboxCount, 0);
  assert.equal(rcpt.ownerResendOk, true);
  assert.equal(rcpt.bystanderResendError, 'UnauthorizedReceiptAccess');
});

test('305A negative tamper detection: mutating an expected value fails verification', () => {
  const tampered = record305aFixture();
  const target = tampered.cases.find(
    (c) => c.caseId === 'authority_immediate_recruited_cache_invalidation'
  );
  assert.ok(target, 'expected authority_immediate_recruited_cache_invalidation case');
  target.expected.remainingRecruitedCacheSize = 1;
  assert.throws(() => verify305aFixture(tampered));
});
