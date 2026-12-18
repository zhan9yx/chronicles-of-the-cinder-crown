import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '303a.json');
const BASELINE_SHA = '65783083a067b7a82284d7e97d939f4ccb3e4e38';

const RECEIPT_CANONICAL_FIELDS = Object.freeze([
  'event_id',
  'job_id',
  'share_id',
  'source_id',
  'completed_tick',
  'output_qty',
  'waste_qty',
]);

function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function cloneJson(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function stageProduction(job, inputLots, tool, actorId, tick) {
  const totalReqInput = (job.required_inputs || []).reduce((acc, r) => acc + r.qty, 0);
  if (totalReqInput === 0 && (job.required_fuel || 0) === 0) {
    return { ok: false, error: 'FreeRecipeRejected' };
  }
  if (job.actor_busy || !actorId || !actorId.trim()) {
    return { ok: false, error: 'ActorBusy' };
  }

  const seenLots = new Map();
  for (const lot of inputLots) {
    if (
      lot.lot_id === job.job_id &&
      job.source_id &&
      lot.source_id &&
      lot.source_id !== job.source_id
    ) {
      return { ok: false, error: 'ConflictingSourceForSameId' };
    }
    const prev = seenLots.get(lot.lot_id);
    if (prev) {
      if (prev.source_id !== lot.source_id || prev.item_id !== lot.item_id) {
        return { ok: false, error: 'ConflictingSourceForSameId' };
      }
    } else {
      seenLots.set(lot.lot_id, { source_id: lot.source_id, item_id: lot.item_id });
    }
  }

  const effectiveWear = job.tool_wear > 0 ? job.tool_wear : tool.wear_per_use;
  if (tool.durability === 0 || tool.durability < effectiveWear) {
    return { ok: false, error: 'ToolBroken' };
  }

  const stagedLots = cloneJson(inputLots);
  const stagedTool = cloneJson(tool);

  for (const req of job.required_inputs || []) {
    let remaining = req.qty;
    for (const lot of stagedLots) {
      if (remaining === 0) break;
      if (!lot.is_fuel && lot.item_id === req.item_id && lot.qty > 0) {
        const take = Math.min(lot.qty, remaining);
        lot.qty -= take;
        remaining -= take;
      }
    }
    if (remaining > 0) {
      return { ok: false, error: 'InsufficientInput' };
    }
  }

  if ((job.required_fuel || 0) > 0) {
    let remainingFuel = job.required_fuel;
    for (const lot of stagedLots) {
      if (remainingFuel === 0) break;
      if (lot.is_fuel && lot.qty > 0) {
        const take = Math.min(lot.qty, remainingFuel);
        lot.qty -= take;
        remainingFuel -= take;
      }
    }
    if (remainingFuel > 0) {
      return { ok: false, error: 'InsufficientFuel' };
    }
  }

  stagedTool.durability = Math.max(0, stagedTool.durability - effectiveWear);

  if (job.force_rollback) {
    return { ok: false, error: 'RollbackTriggered' };
  }

  const receipt = {
    event_id: `evt_prod_${job.job_id}_${actorId}_${tick}`,
    job_id: job.job_id,
    share_id: job.share_id,
    source_id: job.source_id,
    completed_tick: tick,
    output_qty: job.output_qty,
    waste_qty: job.waste_qty || 0,
  };

  return { ok: true, stagedLots, stagedTool, receipt };
}

class ProductionLedgerOracle {
  constructor() {
    this.receiptsByJobId = new Map();
    this.busyActors = new Set();
  }

  completeAtomic(job, inputLots, tool, actorId, tick) {
    if (this.busyActors.has(actorId)) {
      return { ok: false, error: 'ActorBusy' };
    }
    const existing = this.receiptsByJobId.get(job.job_id);
    if (existing) {
      if (existing.source_id !== job.source_id) {
        return { ok: false, error: 'ConflictingSourceForSameId' };
      }
      return { ok: true, receipt: cloneJson(existing) };
    }

    const res = stageProduction(job, inputLots, tool, actorId, tick);
    if (!res.ok) return res;

    for (let i = 0; i < inputLots.length; i += 1) {
      inputLots[i] = res.stagedLots[i];
    }
    Object.assign(tool, res.stagedTool);
    this.receiptsByJobId.set(job.job_id, res.receipt);
    return { ok: true, receipt: res.receipt };
  }
}

class DiningSessionStoreOracle {
  constructor() {
    this.tx_rev = 0;
    this.command_index = {};
    this.serving_index = {};
  }

  serveFeast(commandId, servingId, actorId, shares, tick) {
    if (!commandId || !servingId || !actorId || shares <= 0) {
      return { ok: false, error: 'InvalidInput' };
    }

    const existingCmd = this.command_index[commandId];
    if (existingCmd) {
      if (
        existingCmd.serving_id !== servingId ||
        existingCmd.actor_id !== actorId ||
        existingCmd.shares !== shares
      ) {
        return { ok: false, error: 'CrossLoadConflict' };
      }
      return { ok: false, error: 'DuplicateCommandId' };
    }

    const existingSrv = this.serving_index[servingId];
    if (existingSrv) {
      if (
        existingSrv.command_id !== commandId ||
        existingSrv.host_actor_id !== actorId ||
        existingSrv.total_shares !== shares
      ) {
        return { ok: false, error: 'CrossLoadConflict' };
      }
      return { ok: false, error: 'DuplicateServingId' };
    }

    const receipt = {
      command_id: commandId,
      serving_id: servingId,
      actor_id: actorId,
      shares,
      served_tick: tick,
    };
    const record = {
      serving_id: servingId,
      command_id: commandId,
      host_actor_id: actorId,
      total_shares: shares,
      served_tick: tick,
      consumed_shares: {},
    };

    this.command_index[commandId] = receipt;
    this.serving_index[servingId] = record;
    this.tx_rev += 1;
    return { ok: true, receipt };
  }

  consumeShare(servingId, shareIndex, actorId, tick) {
    const record = this.serving_index[servingId];
    if (!record) return { ok: false, error: 'UnknownServingId' };
    if (shareIndex < 0 || shareIndex >= record.total_shares) {
      return { ok: false, error: 'InvalidShareIndex' };
    }
    const key = String(shareIndex);
    if (record.consumed_shares[key]) {
      return { ok: false, error: 'ShareAlreadyConsumed' };
    }
    const consumption = {
      serving_id: servingId,
      share_index: shareIndex,
      consumer_actor_id: actorId,
      consumed_tick: tick,
    };
    record.consumed_shares[key] = consumption;
    this.tx_rev += 1;
    return { ok: true, consumption };
  }

  exportSnapshot() {
    return JSON.stringify({
      schema_version: 1,
      tx_rev: this.tx_rev,
      command_index: this.command_index,
      serving_index: this.serving_index,
    });
  }

  static importSnapshot(jsonStr) {
    const snap = JSON.parse(jsonStr);
    if (snap.schema_version !== 1) return { ok: false, error: 'SnapshotCorrupt' };

    for (const [cmdKey, receipt] of Object.entries(snap.command_index)) {
      if (cmdKey !== receipt.command_id) return { ok: false, error: 'CrossLoadConflict' };
      const srv = snap.serving_index[receipt.serving_id];
      if (!srv) return { ok: false, error: 'CrossLoadConflict' };
      if (
        srv.command_id !== receipt.command_id ||
        srv.host_actor_id !== receipt.actor_id ||
        srv.total_shares !== receipt.shares ||
        srv.served_tick !== receipt.served_tick
      ) {
        return { ok: false, error: 'CrossLoadConflict' };
      }
    }

    for (const [srvKey, srv] of Object.entries(snap.serving_index)) {
      if (srvKey !== srv.serving_id) return { ok: false, error: 'CrossLoadConflict' };
      if (!snap.command_index[srv.command_id]) return { ok: false, error: 'CrossLoadConflict' };
    }

    const store = new DiningSessionStoreOracle();
    store.tx_rev = snap.tx_rev;
    store.command_index = cloneJson(snap.command_index);
    store.serving_index = cloneJson(snap.serving_index);
    return { ok: true, store };
  }
}

class ProfessionRosterOracle {
  constructor(ownerId, passportToken) {
    this.owner_id = ownerId;
    this.primary_profession = null;
    this.active_secondary_professions = [];
    this.progress = {};
    this.passport_token = passportToken;
    this.high_water_xp = 0;
  }

  totalXp() {
    return Object.values(this.progress).reduce((acc, p) => acc + p.xp, 0);
  }

  highWaterXp() {
    return Math.max(this.high_water_xp, this.totalXp());
  }

  addXp(profId, delta, xpPerRank) {
    if (!this.progress[profId]) {
      this.progress[profId] = { profession_id: profId, rank: 0, xp: 0, mastery_flags: [] };
    }
    this.progress[profId].xp += delta;
    if (xpPerRank > 0) {
      const r = Math.floor(this.progress[profId].xp / xpPerRank);
      if (r > this.progress[profId].rank) this.progress[profId].rank = r;
    }
    this.high_water_xp = Math.max(this.high_water_xp, this.totalXp());
  }

  switchProfessionChecked(validCatalog, targetProfId, gate) {
    if (!gate.in_safe_zone) return { ok: false, error: 'NotInSafeZone' };
    if (gate.has_active_production) return { ok: false, error: 'ActiveProductionInProgress' };
    if (!gate.eligible) return { ok: false, error: 'NotEligible' };
    if (!this.passport_token || gate.passport_token !== this.passport_token) {
      return { ok: false, error: 'PassportTokenMismatch' };
    }
    if (!validCatalog.has(targetProfId)) {
      return { ok: false, error: 'UnknownProfession' };
    }
    const prevHw = this.highWaterXp();
    this.active_secondary_professions = this.active_secondary_professions.filter(
      (id) => id !== targetProfId
    );
    this.primary_profession = targetProfId;
    if (!this.progress[targetProfId]) {
      this.progress[targetProfId] = {
        profession_id: targetProfId,
        rank: 0,
        xp: 0,
        mastery_flags: [],
      };
    }
    this.high_water_xp = Math.max(prevHw, this.totalXp());
    return { ok: true };
  }

  reloadPreservingHighWater(stale) {
    const prevHw = this.highWaterXp();
    for (const [pid, prog] of Object.entries(stale.progress)) {
      if (!this.progress[pid]) {
        this.progress[pid] = cloneJson(prog);
      } else {
        this.progress[pid].xp = Math.max(this.progress[pid].xp, prog.xp);
        this.progress[pid].rank = Math.max(this.progress[pid].rank, prog.rank);
      }
    }
    this.high_water_xp = Math.max(prevHw, stale.highWaterXp(), this.totalXp());
  }
}

export function record303aFixture() {
  const cases = [];

  // 1. 7-field CompletionReceipt + atomic deduction
  const ledger1 = new ProductionLedgerOracle();
  const job1 = {
    job_id: 'job_smelt_001',
    recipe_id: 'recipe_iron_ingot',
    share_id: 'share_forge_001',
    source_id: 'src_forge_station_a',
    required_inputs: [{ item_id: 'item_iron_ore', qty: 3 }],
    required_fuel: 2,
    tool_wear: 5,
    output_qty: 2,
    waste_qty: 1,
    actor_busy: false,
    force_rollback: false,
  };
  const lots1 = [
    { lot_id: 'lot_ore_01', item_id: 'item_iron_ore', source_id: 'src_mine_north', qty: 5, is_fuel: false },
    { lot_id: 'lot_coal_01', item_id: 'item_charcoal', source_id: 'src_kiln_east', qty: 4, is_fuel: true },
  ];
  const tool1 = { tool_id: 'tool_forge_hammer', durability: 50, max_durability: 50, wear_per_use: 5 };
  const res1 = ledger1.completeAtomic(job1, lots1, tool1, 'actor_smith_01', 420);

  cases.push({
    caseId: 'production_7_field_receipt_and_atomic_deduction',
    input: { jobId: job1.job_id, tick: 420 },
    expected: {
      ok: res1.ok,
      receiptFieldKeys: Object.keys(res1.receipt),
      receipt: res1.receipt,
      remainingOreQty: lots1[0].qty,
      remainingFuelQty: lots1[1].qty,
      remainingToolDurability: tool1.durability,
    },
  });

  // 2. Free recipe rejection + same-ID conflicting source + full failure rollback
  const freeJob = { ...cloneJson(job1), job_id: 'job_free_001', required_inputs: [], required_fuel: 0 };
  const tool2 = { tool_id: 'tool_forge_hammer', durability: 40, max_durability: 50, wear_per_use: 5 };
  const freeRes = stageProduction(freeJob, lots1, tool2, 'actor_smith_01', 500);

  const conflictLots = [
    { lot_id: 'lot_dup_01', item_id: 'item_iron_ore', source_id: 'src_mine_north', qty: 2, is_fuel: false },
    { lot_id: 'lot_dup_01', item_id: 'item_iron_ore', source_id: 'src_mine_south', qty: 2, is_fuel: false },
    { lot_id: 'lot_coal_01', item_id: 'item_charcoal', source_id: 'src_kiln_east', qty: 4, is_fuel: true },
  ];
  const conflictLotRes = stageProduction(job1, conflictLots, tool2, 'actor_smith_01', 510);

  const conflictJob = { ...cloneJson(job1), source_id: 'src_forge_station_rogue' };
  const conflictLedgerRes = ledger1.completeAtomic(conflictJob, lots1, tool1, 'actor_smith_01', 525);

  const rbLots = [
    { lot_id: 'lot_ore_01', item_id: 'item_iron_ore', source_id: 'src_mine_north', qty: 5, is_fuel: false },
    { lot_id: 'lot_coal_01', item_id: 'item_charcoal', source_id: 'src_kiln_east', qty: 1, is_fuel: true },
  ];
  const rbTool = { tool_id: 'tool_forge_hammer', durability: 50, max_durability: 50, wear_per_use: 5 };
  const insufFuelRes = new ProductionLedgerOracle().completeAtomic(job1, rbLots, rbTool, 'actor_smith_01', 600);

  const forceRbJob = { ...cloneJson(job1), job_id: 'job_rb_001', force_rollback: true };
  const rbFullLots = [
    { lot_id: 'lot_ore_01', item_id: 'item_iron_ore', source_id: 'src_mine_north', qty: 5, is_fuel: false },
    { lot_id: 'lot_coal_01', item_id: 'item_charcoal', source_id: 'src_kiln_east', qty: 4, is_fuel: true },
  ];
  const forceRbRes = new ProductionLedgerOracle().completeAtomic(forceRbJob, rbFullLots, rbTool, 'actor_smith_01', 603);

  cases.push({
    caseId: 'production_guards_and_full_rollback',
    input: { checkedErrors: ['FreeRecipeRejected', 'ConflictingSourceForSameId', 'InsufficientFuel', 'RollbackTriggered'] },
    expected: {
      freeRecipeError: freeRes.error,
      conflictLotError: conflictLotRes.error,
      conflictLedgerError: conflictLedgerRes.error,
      insufficientFuelError: insufFuelRes.error,
      rollbackTriggeredError: forceRbRes.error,
      rbLotsUnchangedOre: rbFullLots[0].qty,
      rbLotsUnchangedFuel: rbFullLots[1].qty,
      rbToolUnchangedDurability: rbTool.durability,
    },
  });

  // 3. DiningSessionStore dual-index cold-reload + duplicate feast + consumed share + cross-load conflict
  const dining = new DiningSessionStoreOracle();
  const served = dining.serveFeast('cmd_feast_01', 'srv_feast_01', 'actor_chef_01', 3, 100);
  const cons0 = dining.consumeShare('srv_feast_01', 0, 'actor_guest_a', 105);
  const snap = dining.exportSnapshot();
  const imported = DiningSessionStoreOracle.importSnapshot(snap);
  const reloaded = imported.store;
  const dupCmdAfterReload = reloaded.serveFeast('cmd_feast_01', 'srv_feast_01', 'actor_chef_01', 3, 200);
  const dupShareAfterReload = reloaded.consumeShare('srv_feast_01', 0, 'actor_guest_b', 205);
  const crossConflictCmd = reloaded.serveFeast('cmd_feast_01', 'srv_feast_99', 'actor_chef_01', 3, 206);
  const crossConflictSrv = reloaded.serveFeast('cmd_feast_99', 'srv_feast_01', 'actor_chef_01', 3, 207);
  const cons1AfterReload = reloaded.consumeShare('srv_feast_01', 1, 'actor_guest_b', 210);

  const tamperedSnap = JSON.parse(snap);
  tamperedSnap.serving_index = {};
  const tamperedImport = DiningSessionStoreOracle.importSnapshot(JSON.stringify(tamperedSnap));

  cases.push({
    caseId: 'dining_dual_index_cold_reload_and_cross_load_conflict',
    input: { commandId: 'cmd_feast_01', servingId: 'srv_feast_01', shares: 3 },
    expected: {
      servedOk: served.ok,
      consume0Ok: cons0.ok,
      snapshotRoundTripParity: reloaded.exportSnapshot() !== '' && Object.keys(reloaded.command_index).length === 1 && Object.keys(reloaded.serving_index).length === 1,
      dupCmdAfterReloadError: dupCmdAfterReload.error,
      dupShareAfterReloadError: dupShareAfterReload.error,
      crossConflictCmdError: crossConflictCmd.error,
      crossConflictSrvError: crossConflictSrv.error,
      tamperedImportError: tamperedImport.error,
      consume1AfterReloadOk: cons1AfterReload.ok,
    },
  });

  // 4. Profession switch gate preconditions + monotonic high_water_xp across switches & reloads
  const catalog = new Set(['blacksmith', 'cook', 'alchemist']);
  const roster = new ProfessionRosterOracle('player_aria', 'passport_tok_aria_v1');
  roster.primary_profession = 'blacksmith';
  roster.addXp('blacksmith', 450, 100);

  const errZone = roster.switchProfessionChecked(catalog, 'cook', {
    in_safe_zone: false,
    has_active_production: false,
    eligible: true,
    passport_token: 'passport_tok_aria_v1',
  });
  const errProd = roster.switchProfessionChecked(catalog, 'cook', {
    in_safe_zone: true,
    has_active_production: true,
    eligible: true,
    passport_token: 'passport_tok_aria_v1',
  });
  const errElig = roster.switchProfessionChecked(catalog, 'cook', {
    in_safe_zone: true,
    has_active_production: false,
    eligible: false,
    passport_token: 'passport_tok_aria_v1',
  });
  const errTok = roster.switchProfessionChecked(catalog, 'cook', {
    in_safe_zone: true,
    has_active_production: false,
    eligible: true,
    passport_token: 'forged_token',
  });
  const primaryAfterRejects = roster.primary_profession;

  const okSwitch = roster.switchProfessionChecked(catalog, 'cook', {
    in_safe_zone: true,
    has_active_production: false,
    eligible: true,
    passport_token: 'passport_tok_aria_v1',
  });
  const hwAfterSwitch = roster.highWaterXp();
  roster.addXp('cook', 200, 100);
  const hwAfterCookXp = roster.highWaterXp();

  const stale = new ProfessionRosterOracle('player_aria', 'passport_tok_aria_v1');
  stale.primary_profession = 'blacksmith';
  stale.addXp('blacksmith', 100, 100);
  roster.reloadPreservingHighWater(stale);
  const hwAfterStaleReload = roster.highWaterXp();

  cases.push({
    caseId: 'profession_switch_gate_and_monotonic_high_water_xp',
    input: { ownerId: 'player_aria', initialBlacksmithXp: 450, addedCookXp: 200, staleReloadXp: 100 },
    expected: {
      notInSafeZoneError: errZone.error,
      activeProductionError: errProd.error,
      notEligibleError: errElig.error,
      passportTokenMismatchError: errTok.error,
      primaryUnchangedAfterRejects: primaryAfterRejects,
      validSwitchOk: okSwitch.ok,
      primaryAfterValidSwitch: roster.primary_profession,
      highWaterAfterSwitch: hwAfterSwitch,
      highWaterAfterCookXp: hwAfterCookXp,
      highWaterAfterStaleReload: hwAfterStaleReload,
    },
  });

  const body = {
    baselineSha: BASELINE_SHA,
    module: 'production_dining_profession_303a',
    status: 'recorded',
    version: 1,
    legacyDefects: [
      {
        sourceFile: 'src/extensions/life/DiningSessionCoordinator.js',
        defectId: 'LEGACY-DINING-COLD-RELOAD-DUAL-INDEX-CLEAR',
        description:
          'Legacy JS DiningSessionCoordinator.restore() cleared _receiptsByCommandId and _receiptsByServingId instead of persisting and restoring both indices atomically, enabling cold-reload duplicate feast replays and cross-load conflicting servings.',
        fixedIn: 'rust/seed_core/src/dining.rs',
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

export function verify303aFixture(fixtureObj) {
  const fresh = record303aFixture();
  assert.equal(fixtureObj.baselineSha, BASELINE_SHA);
  assert.equal(fixtureObj.module, 'production_dining_profession_303a');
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

if (process.env.SEED_RECORD_303A === '1') {
  const payload = `${JSON.stringify(record303aFixture(), null, 2)}\n`;
  fs.mkdirSync(path.dirname(FIXTURE_PATH), { recursive: true });
  fs.writeFileSync(FIXTURE_PATH, payload, 'utf8');
}

test('303A fixture schema, double-record SHA-256 determinism, and committed parity', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-303a-'));
  try {
    const rec1 = `${JSON.stringify(record303aFixture(), null, 2)}\n`;
    const rec2 = `${JSON.stringify(record303aFixture(), null, 2)}\n`;
    const p1 = path.join(tmpDir, 'rec1.json');
    const p2 = path.join(tmpDir, 'rec2.json');
    fs.writeFileSync(p1, rec1, 'utf8');
    fs.writeFileSync(p2, rec2, 'utf8');

    const h1 = sha256Hex(fs.readFileSync(p1, 'utf8'));
    const h2 = sha256Hex(fs.readFileSync(p2, 'utf8'));
    assert.equal(h1, h2, 'double-record file SHA-256 must match 100%');

    assert.equal(fs.existsSync(FIXTURE_PATH), true, 'fixtures/native/303a.json must exist');
    const committedText = fs.readFileSync(FIXTURE_PATH, 'utf8');
    assert.equal(sha256Hex(committedText), h1, 'committed 303a.json must match fresh oracle');

    const parsed = JSON.parse(committedText);
    verify303aFixture(parsed);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('303A Rust source contracts, static safety guardrails, and legacy defect documentation', () => {
  const srcFiles = ['production.rs', 'dining.rs', 'profession.rs'];
  const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

  for (const name of srcFiles) {
    const content = fs.readFileSync(path.join(REPO_ROOT, 'rust', 'seed_core', 'src', name), 'utf8');
    assert.equal(/\.unwrap\s*\(/.test(content), false, `${name} must not call .unwrap()`);
    assert.equal(/\.expect\s*\(/.test(content), false, `${name} must not call .expect()`);
    assert.equal(/\bunsafe\b/.test(content), false, `${name} must not use unsafe`);
    assert.equal(/std::time/.test(content), false, `${name} must not use std::time`);
    assert.equal(content.includes(' \u00b7 '), false, `${name} must not contain spaced middle dot`);
    assert.equal(emojiRegex.test(content), false, `${name} must not contain Unicode emoji`);
  }

  // Verify production.rs canonical 7-field CompletionReceipt and complete() signature.
  const prodRs = fs.readFileSync(path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'production.rs'), 'utf8');
  assert.ok(prodRs.includes('pub struct CompletionReceipt'));
  for (const field of RECEIPT_CANONICAL_FIELDS) {
    assert.ok(prodRs.includes(`pub ${field}:`), `production.rs CompletionReceipt must have pub ${field}`);
  }
  assert.ok(prodRs.includes('pub fn complete('));
  for (const variant of [
    'FreeRecipeRejected',
    'ConflictingSourceForSameId',
    'InsufficientInput',
    'InsufficientFuel',
    'ToolBroken',
    'ActorBusy',
    'RollbackTriggered',
  ]) {
    assert.ok(prodRs.includes(variant), `production.rs must define ProductionError::${variant}`);
  }

  // Verify dining.rs dual-index persistence and snapshot round-trip API.
  const diningRs = fs.readFileSync(path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'dining.rs'), 'utf8');
  assert.ok(diningRs.includes('pub command_index: BTreeMap<String, DiningReceipt>'));
  assert.ok(diningRs.includes('pub serving_index: BTreeMap<String, ServingRecord>'));
  assert.ok(diningRs.includes('pub fn serve_feast('));
  assert.ok(diningRs.includes('pub fn consume_share('));
  assert.ok(diningRs.includes('pub fn export_snapshot('));
  assert.ok(diningRs.includes('pub fn import_snapshot('));
  for (const variant of ['DuplicateCommandId', 'DuplicateServingId', 'ShareAlreadyConsumed', 'CrossLoadConflict']) {
    assert.ok(diningRs.includes(variant), `dining.rs must define DiningError::${variant}`);
  }

  // Verify profession.rs preserves existing API and adds switch_profession_checked + high_water_xp.
  const profRs = fs.readFileSync(path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'profession.rs'), 'utf8');
  for (const sym of [
    'pub struct ProfessionCatalog',
    'pub struct ProfessionRoster',
    'pub fn merge_passports_high_water(',
    'pub struct ResidentProfessionDirectory',
    'pub fn switch_profession_checked(',
    'pub high_water_xp: u64',
    'pub in_safe_zone: bool',
    'pub has_active_production: bool',
    'pub eligible: bool',
    'pub passport_token: String',
  ]) {
    assert.ok(profRs.includes(sym), `profession.rs must contain '${sym}'`);
  }

  // Verify legacy JS DiningSessionCoordinator cold-reload defect exists as documented.
  const legacyDiningJs = fs.readFileSync(
    path.join(REPO_ROOT, 'src', 'extensions', 'life', 'DiningSessionCoordinator.js'),
    'utf8'
  );
  assert.ok(legacyDiningJs.includes('this._receiptsByCommandId.clear();'));
  assert.ok(legacyDiningJs.includes('this._receiptsByServingId.clear();'));
});

test('303A oracle scenario invariants all hold', () => {
  const fixture = record303aFixture();
  const byId = new Map(fixture.cases.map((c) => [c.caseId, c.expected]));

  const prod = byId.get('production_7_field_receipt_and_atomic_deduction');
  assert.equal(prod.ok, true);
  assert.deepEqual(prod.receiptFieldKeys, RECEIPT_CANONICAL_FIELDS);
  assert.equal(prod.remainingOreQty, 2);
  assert.equal(prod.remainingFuelQty, 2);
  assert.equal(prod.remainingToolDurability, 45);

  const guards = byId.get('production_guards_and_full_rollback');
  assert.equal(guards.freeRecipeError, 'FreeRecipeRejected');
  assert.equal(guards.conflictLotError, 'ConflictingSourceForSameId');
  assert.equal(guards.conflictLedgerError, 'ConflictingSourceForSameId');
  assert.equal(guards.insufficientFuelError, 'InsufficientFuel');
  assert.equal(guards.rollbackTriggeredError, 'RollbackTriggered');
  assert.equal(guards.rbLotsUnchangedOre, 5);
  assert.equal(guards.rbLotsUnchangedFuel, 4);
  assert.equal(guards.rbToolUnchangedDurability, 50);

  const dining = byId.get('dining_dual_index_cold_reload_and_cross_load_conflict');
  assert.equal(dining.servedOk, true);
  assert.equal(dining.consume0Ok, true);
  assert.equal(dining.snapshotRoundTripParity, true);
  assert.equal(dining.dupCmdAfterReloadError, 'DuplicateCommandId');
  assert.equal(dining.dupShareAfterReloadError, 'ShareAlreadyConsumed');
  assert.equal(dining.crossConflictCmdError, 'CrossLoadConflict');
  assert.equal(dining.crossConflictSrvError, 'CrossLoadConflict');
  assert.equal(dining.tamperedImportError, 'CrossLoadConflict');
  assert.equal(dining.consume1AfterReloadOk, true);

  const prof = byId.get('profession_switch_gate_and_monotonic_high_water_xp');
  assert.equal(prof.notInSafeZoneError, 'NotInSafeZone');
  assert.equal(prof.activeProductionError, 'ActiveProductionInProgress');
  assert.equal(prof.notEligibleError, 'NotEligible');
  assert.equal(prof.passportTokenMismatchError, 'PassportTokenMismatch');
  assert.equal(prof.primaryUnchangedAfterRejects, 'blacksmith');
  assert.equal(prof.validSwitchOk, true);
  assert.equal(prof.primaryAfterValidSwitch, 'cook');
  assert.equal(prof.highWaterAfterSwitch, 450);
  assert.equal(prof.highWaterAfterCookXp, 650);
  assert.equal(prof.highWaterAfterStaleReload, 650);
});

test('303A negative tamper detection: mutating an expected value fails verification', () => {
  const tampered = record303aFixture();
  const target = tampered.cases.find(
    (c) => c.caseId === 'profession_switch_gate_and_monotonic_high_water_xp'
  );
  assert.ok(target, 'expected profession_switch_gate_and_monotonic_high_water_xp case');
  target.expected.highWaterAfterStaleReload = 100;
  assert.throws(() => verify303aFixture(tampered));
});
