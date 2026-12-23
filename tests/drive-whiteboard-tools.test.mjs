import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  BOARD_STATE_FILENAME,
  DEFAULT_DELIVERIES_FOLDER_ID,
  DEFAULT_MAX_ATTEMPTS,
  DEFAULT_MIN_SPACING_MS,
  DEFAULT_RETRY_BACKOFF_MS,
  DEFAULT_SEAT_LABELS,
  DEFAULT_WHITEBOARD_FOLDER_ID,
  PROTOCOL_FILENAME,
  VALID_SEATS,
  createGdriveRunner,
  createInitialBoardState,
  isRateLimitError,
  isValidSeatInboxName,
  isValidSeatOutboxName,
  normalizeBoardState,
  parseLsOutput,
  parseMutateIdOutput,
  runInitPlan,
  runPublish,
  runStatus,
  seatInboxName,
  seatOutboxName,
  sha256Buffer,
  validateBoardState,
  validateOutboxPayload,
} from '../scripts/workflow/whiteboard-cli.mjs';

import {
  DEFAULT_POLL_INTERVAL_SEC,
  diffDriveSnapshots,
  isAutoDownloadTarget,
  isCoordinatorOwnedFile,
  loadWatchState,
  pollOnce,
  runWatchLoop,
} from '../scripts/workflow/watch-drive-whiteboard.mjs';

function makeTmpDir(prefix = 'dod-wb-test-') {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

test('defaults lock live Drive folder IDs, >=4s spacing, 120s interval, and 5s->15s->30s backoff', () => {
  assert.equal(DEFAULT_DELIVERIES_FOLDER_ID, '10C0gjE-I3sTjjeEKlxRoy2SsAmhki1qF');
  assert.equal(DEFAULT_WHITEBOARD_FOLDER_ID, '1ArLHbUSmdMVS1eJA6ew3W81HkxnlOmOB');
  assert.equal(DEFAULT_MIN_SPACING_MS, 4000);
  assert.equal(DEFAULT_MAX_ATTEMPTS, 4);
  assert.deepEqual([...DEFAULT_RETRY_BACKOFF_MS], [5000, 15000, 30000]);
  assert.equal(DEFAULT_POLL_INTERVAL_SEC, 120);
  assert.deepEqual([...VALID_SEATS], ['session2', 'session4', 'session5', 'session_qa', 'session_builder']);
  assert.equal(DEFAULT_SEAT_LABELS.session_builder, 'Session Builder (Unified Subagent-Capable Asset Factory)');
});

test('BOARD_STATE.json and OUTBOX_<seat>.json schema validators accept valid docs and reject invalid ones', () => {
  const initial = createInitialBoardState({ updatedAt: '2026-12-22T04:00:00.000Z' });
  const ok = validateBoardState(initial);
  assert.equal(ok.ok, true);
  assert.deepEqual(ok.errors, []);

  const broken = structuredClone(initial);
  broken.schemaVersion = 99;
  broken.seats.session_qa.status = 'invalid_status';
  delete broken.seats.session5;
  const bad = validateBoardState(broken);
  assert.equal(bad.ok, false);
  assert.ok(bad.errors.length >= 3);

  const validOutbox = {
    seat: 'session4',
    taskId: 'wave8a_s4_creatures_160',
    status: 'DONE',
    zipName: 'wave8a_s4_creatures_20261222.zip',
    zipFileId: '1EgwkC1Yo4Fjai1jVraSC8NsreNU2ROq6',
    sha256: '9161f908b50b88e994d80426efddcb684b05ceae37b830f57ed311178c426d0a',
    fileCount: 175,
    summary: 'Wave-8A complete',
    completedAt: '2026-12-22T04:10:00Z',
  };
  assert.equal(validateOutboxPayload(validOutbox).ok, true);
  assert.equal(validateOutboxPayload({ ...validOutbox, seat: 'unknown_seat' }).ok, false);
  assert.equal(validateOutboxPayload({ ...validOutbox, taskId: '' }).ok, false);
  assert.equal(validateOutboxPayload({ ...validOutbox, status: 'BAD_STATE' }).ok, false);
});

test('session_builder supports wave-suffixed inbox/outbox, retired legacy seats, and optional metadata', async () => {
  assert.equal(seatInboxName('session_builder'), 'INBOX_session_builder.md');
  assert.equal(seatInboxName('session_builder', 'wave25a'), 'INBOX_session_builder_wave25a.md');
  assert.equal(seatOutboxName('session_builder'), 'OUTBOX_session_builder.json');
  assert.equal(seatOutboxName('session_builder', 'wave25a'), 'OUTBOX_session_builder_wave25a.json');

  assert.equal(isValidSeatInboxName('session_builder', 'INBOX_session_builder.md'), true);
  assert.equal(isValidSeatInboxName('session_builder', 'INBOX_session_builder_wave25a.md'), true);
  assert.equal(isValidSeatInboxName('session_builder', 'INBOX_session2.md'), false);
  assert.equal(isValidSeatOutboxName('session_builder', 'OUTBOX_session_builder.json'), true);
  assert.equal(isValidSeatOutboxName('session_builder', 'OUTBOX_session_builder_wave25a.json'), true);
  assert.equal(isValidSeatOutboxName('session_builder', 'OUTBOX_session4_wave25a.json'), false);

  const board = createInitialBoardState({ updatedAt: '2026-12-23T04:00:00.000Z' });
  board.subagentBudget = { maxConcurrent: 6, model: 'Gemini Neon' };
  board.seats.session_builder.status = 'PENDING';
  board.seats.session_builder.taskId = 'wave25a_unified_builder';
  board.seats.session_builder.inboxFile = 'INBOX_session_builder_wave25a.md';
  board.seats.session_builder.outboxFile = 'OUTBOX_session_builder_wave25a.json';
  board.seats.session_builder.subagentBudget = { maxWorkers: 4 };
  for (const legacy of ['session2', 'session4', 'session5']) {
    board.seats[legacy].status = 'RETIRED';
    board.seats[legacy].retiredMergedInto = 'session_builder';
  }
  assert.deepEqual(validateBoardState(board), { ok: true, errors: [] });

  const normalized = normalizeBoardState(board);
  assert.deepEqual(normalized.subagentBudget, { maxConcurrent: 6, model: 'Gemini Neon' });
  assert.deepEqual(normalized.seats.session_builder.subagentBudget, { maxWorkers: 4 });
  assert.equal(normalized.seats.session2.retiredMergedInto, 'session_builder');
  assert.equal(normalized.seats.session_builder.inboxFile, 'INBOX_session_builder_wave25a.md');
  assert.equal(normalized.seats.session_builder.outboxFile, 'OUTBOX_session_builder_wave25a.json');

  // Legacy 4-seat BOARD_STATE.json without session_builder remains valid and normalizes cleanly
  const legacy4 = createInitialBoardState({ updatedAt: '2026-12-22T04:00:00.000Z' });
  delete legacy4.seats.session_builder;
  assert.deepEqual(validateBoardState(legacy4), { ok: true, errors: [] });
  const upgraded = normalizeBoardState(legacy4);
  assert.equal(upgraded.seats.session_builder.status, 'IDLE');
  assert.equal(upgraded.seats.session_builder.inboxFile, 'INBOX_session_builder.md');

  const builderOutbox = {
    seat: 'session_builder',
    taskId: 'wave25a_unified_builder',
    status: 'DONE',
    zipName: 'wave25a_session_builder_20261223.zip',
    sha256: 'a'.repeat(64),
    fileCount: 48,
    subagentBudget: { maxWorkers: 4, workersUsed: 4 },
    summary: 'Wave 25A complete',
    completedAt: '2026-12-23T04:15:00Z',
  };
  assert.deepEqual(
    validateOutboxPayload(builderOutbox, { fileName: 'OUTBOX_session_builder_wave25a.json' }),
    { ok: true, errors: [] }
  );
  assert.equal(
    validateOutboxPayload(builderOutbox, { fileName: 'OUTBOX_session2_wave25a.json' }).ok,
    false
  );

  // Publish with wave-suffixed inbox/outbox preserves top-level subagentBudget & retiredMergedInto
  const tmp = makeTmpDir();
  const promptPath = path.join(tmp, 'wave25a.md');
  fs.writeFileSync(promptPath, '# Wave 25A Unified Builder Prompt\n', 'utf8');
  const driveFiles = new Map([
    [
      'id_board',
      {
        id: 'id_board',
        name: BOARD_STATE_FILENAME,
        mimeType: 'application/json',
        modifiedTime: '2026-12-23T04:00:00Z',
        content: Buffer.from(JSON.stringify(board, null, 2)),
      },
    ],
  ]);
  const runner = createGdriveRunner({
    minSpacingMs: 0,
    sleepFn: async () => {},
    execFn: async (args) => {
      const [ns, cmd] = args;
      if (ns === 'readonly' && cmd === 'ls') {
        const rows = [...driveFiles.values()].map((f) => ({
          id: f.id,
          name: f.name,
          mimeType: f.mimeType,
          modifiedTime: f.modifiedTime,
          size: String(f.content.byteLength),
        }));
        return { stdout: JSON.stringify(rows), stderr: '' };
      }
      if (ns === 'readonly' && cmd === 'download') {
        const rec = driveFiles.get(args[2]);
        fs.writeFileSync(args[args.indexOf('--out') + 1], rec.content);
        return { stdout: '', stderr: '' };
      }
      if (ns === 'mutate' && cmd === 'upload') {
        const localPath = args[2];
        const name = path.basename(localPath);
        const id = 'id_inbox_wave25a';
        driveFiles.set(id, {
          id,
          name,
          mimeType: 'text/markdown',
          modifiedTime: '2026-12-23T04:12:00Z',
          content: fs.readFileSync(localPath),
        });
        return { stdout: JSON.stringify({ id, name }), stderr: '' };
      }
      if (ns === 'mutate' && cmd === 'update') {
        const rec = driveFiles.get(args[2]);
        rec.content = fs.readFileSync(args[3]);
        return { stdout: JSON.stringify({ id: rec.id, name: rec.name }), stderr: '' };
      }
      throw new Error(`Unexpected mock args: ${args.join(' ')}`);
    },
  });

  const pub = await runPublish({
    runner,
    seat: 'session_builder',
    taskId: 'wave25a_unified_builder',
    wave: 'wave25a',
    promptPath,
    apply: true,
    nowIso: '2026-12-23T04:12:00.000Z',
  });
  assert.equal(pub.actions[0].name, 'INBOX_session_builder_wave25a.md');
  assert.equal(pub.boardState.seats.session_builder.inboxFile, 'INBOX_session_builder_wave25a.md');
  assert.equal(pub.boardState.seats.session_builder.outboxFile, 'OUTBOX_session_builder_wave25a.json');
  assert.deepEqual(pub.boardState.subagentBudget, { maxConcurrent: 6, model: 'Gemini Neon' });
  assert.deepEqual(pub.boardState.seats.session_builder.subagentBudget, { maxWorkers: 4 });
  assert.equal(pub.boardState.seats.session2.retiredMergedInto, 'session_builder');
  assert.equal(pub.boardState.seats.session4.retiredMergedInto, 'session_builder');
  assert.equal(pub.boardState.seats.session5.retiredMergedInto, 'session_builder');

  fs.rmSync(tmp, { recursive: true, force: true });
});

test('gdrive runner enforces >=4s spacing and 5s->15s->30s exponential backoff on rate limits', async () => {
  let fakeNow = 100000;
  const sleeps = [];
  const retries = [];
  let lsAttempt = 0;

  const runner = createGdriveRunner({
    minSpacingMs: 4000,
    retryBackoffMs: [5000, 15000, 30000],
    maxAttempts: 4,
    nowFn: () => fakeNow,
    sleepFn: async (ms) => {
      sleeps.push(ms);
      fakeNow += ms;
    },
    onRetry: (info) => retries.push(info),
    execFn: async (args) => {
      fakeNow += 200; // simulated command duration
      if (args[1] === 'ls') {
        lsAttempt += 1;
        if (lsAttempt <= 3) {
          const err = new Error('googleapi: Error 403: Rate Limit Exceeded (defaultPerMinutePerProject), rateLimitExceeded');
          err.stderr = 'RATE_LIMIT_EXCEEDED';
          throw err;
        }
        return { stdout: JSON.stringify([{ id: 'f1', name: 'ok.zip', modifiedTime: '2026-12-22T04:00:00Z', size: '42' }]), stderr: '' };
      }
      return { stdout: '{}', stderr: '' };
    },
  });

  assert.equal(isRateLimitError('403 rateLimitExceeded defaultPerMinutePerProject'), true);
  assert.equal(isRateLimitError('HTTP 429 Too Many Requests'), true);
  assert.equal(isRateLimitError('404 File not found'), false);

  const items = await runner.ls(DEFAULT_DELIVERIES_FOLDER_ID);
  assert.equal(items.length, 1);
  assert.equal(lsAttempt, 4);
  assert.equal(retries.length, 3);
  assert.deepEqual(
    retries.map((r) => r.delayMs),
    [5000, 15000, 30000]
  );

  // Immediately calling info() must sleep >= 4000ms for pacing
  sleeps.length = 0;
  await runner.info('f1');
  assert.equal(sleeps[0], 4000);
});

test('gdrive runner does not retry non-rate-limit errors', async () => {
  let calls = 0;
  const runner = createGdriveRunner({
    minSpacingMs: 0,
    sleepFn: async () => {},
    execFn: async () => {
      calls += 1;
      throw new Error('404 File not found');
    },
  });

  await assert.rejects(() => runner.ls('missing_id'), /404 File not found/);
  assert.equal(calls, 1);
});

test('whiteboard-cli init-plan and publish respect dry-run (0 mutate calls) and preserve Drive file IDs on apply', async () => {
  const tmp = makeTmpDir();
  const promptFile = path.join(tmp, 'prompt_qa.md');
  const promptBody = '# Session QA Task\nInspect all non-quadruped categories.\n';
  fs.writeFileSync(promptFile, promptBody, 'utf8');

  const mutateCalls = [];
  const driveStore = new Map();
  let nextId = 100;

  // Seed existing files on Drive matching live coordinator BOARD_STATE.json schema
  const existingBoard = createInitialBoardState({ updatedAt: '2026-12-22T03:00:00.000Z', baseMainSha: '079a33e5' });
  existingBoard.seats.session2.status = 'WORKING';
  existingBoard.seats.session2.taskId = 'wave8d_s2_atomic_vessels_zerothree_20261222';
  existingBoard.seats.session_qa.status = 'PREPARING';
  existingBoard.seats.session_qa.taskId = 'session_qa_visual_audit_20261222';
  existingBoard.seats.session_qa.expectedZipName = 'session_qa_visual_audit_20261222.zip';
  driveStore.set('id_board_001', {
    id: 'id_board_001',
    name: BOARD_STATE_FILENAME,
    parentId: DEFAULT_WHITEBOARD_FOLDER_ID,
    mimeType: 'application/json',
    modifiedTime: '2026-12-22T03:00:00.000Z',
    content: Buffer.from(JSON.stringify(existingBoard, null, 2)),
  });
  driveStore.set('id_inbox_qa_001', {
    id: 'id_inbox_qa_001',
    name: 'INBOX_session_qa.md',
    parentId: DEFAULT_WHITEBOARD_FOLDER_ID,
    mimeType: 'text/markdown',
    modifiedTime: '2026-12-22T03:00:00.000Z',
    content: Buffer.from('# Old inbox'),
  });

  const runner = createGdriveRunner({
    minSpacingMs: 0,
    sleepFn: async () => {},
    execFn: async (args) => {
      const [ns, cmd] = args;
      if (ns === 'mutate') mutateCalls.push([...args]);

      if (ns === 'readonly' && cmd === 'ls') {
        const folderId = args[2];
        const rows = [...driveStore.values()]
          .filter((f) => f.parentId === folderId)
          .map((f) => ({
            id: f.id,
            name: f.name,
            mimeType: f.mimeType,
            modifiedTime: f.modifiedTime,
            size: String(f.content.byteLength),
          }));
        return { stdout: JSON.stringify(rows), stderr: '' };
      }

      if (ns === 'readonly' && cmd === 'download') {
        const fileId = args[2];
        const outIdx = args.indexOf('--out');
        const outPath = args[outIdx + 1];
        const rec = driveStore.get(fileId);
        assert.ok(rec, `Missing mock Drive file ${fileId}`);
        fs.writeFileSync(outPath, rec.content);
        return { stdout: '', stderr: '' };
      }

      if (ns === 'mutate' && cmd === 'update') {
        const fileId = args[2];
        const localPath = args[3];
        const rec = driveStore.get(fileId);
        assert.ok(rec, `Cannot update missing file ${fileId}`);
        rec.content = fs.readFileSync(localPath);
        rec.modifiedTime = '2026-12-22T04:10:00.000Z';
        return { stdout: JSON.stringify({ id: rec.id, name: rec.name }), stderr: '' };
      }

      if (ns === 'mutate' && cmd === 'upload') {
        const localPath = args[2];
        const parentIdx = args.indexOf('--parent');
        const parentId = args[parentIdx + 1];
        const mimeIdx = args.indexOf('--mime-type');
        const mimeType = mimeIdx >= 0 ? args[mimeIdx + 1] : 'application/octet-stream';
        const id = `id_new_${++nextId}`;
        const name = path.basename(localPath);
        driveStore.set(id, {
          id,
          name,
          parentId,
          mimeType,
          modifiedTime: '2026-12-22T04:10:00.000Z',
          content: fs.readFileSync(localPath),
        });
        return { stdout: JSON.stringify({ id, name }), stderr: '' };
      }

      throw new Error(`Unexpected mock gdrive args: ${args.join(' ')}`);
    },
  });

  // 1. init-plan dry-run must execute ZERO mutate commands
  const initDry = await runInitPlan({ runner, apply: false });
  assert.equal(initDry.dryRun, true);
  assert.equal(mutateCalls.length, 0);
  assert.equal(initDry.boardState.seats.session2.taskId, 'wave8d_s2_atomic_vessels_zerothree_20261222');

  // 2. publish dry-run must execute ZERO mutate commands
  const pubDry = await runPublish({
    runner,
    seat: 'session_qa',
    taskId: 'session_qa_visual_audit_20261222',
    promptPath: promptFile,
    apply: false,
  });
  assert.equal(pubDry.dryRun, true);
  assert.equal(mutateCalls.length, 0);
  assert.equal(pubDry.actions[0].op, 'update');
  assert.equal(pubDry.actions[0].fileId, 'id_inbox_qa_001');
  assert.equal(pubDry.actions[1].op, 'update');
  assert.equal(pubDry.actions[1].fileId, 'id_board_001');
  assert.equal(pubDry.promptSha256, sha256Buffer(Buffer.from(promptBody, 'utf8')));

  // 3. publish --apply updates INBOX first and BOARD_STATE second, preserving BOTH Drive IDs and session2 state
  const pubApply = await runPublish({
    runner,
    seat: 'session_qa',
    taskId: 'session_qa_visual_audit_20261222',
    promptPath: promptFile,
    notes: 'Full non-quadruped audit',
    apply: true,
    nowIso: '2026-12-22T04:15:00.000Z',
  });
  assert.equal(pubApply.dryRun, false);
  assert.equal(mutateCalls.length, 2);
  assert.equal(mutateCalls[0][1], 'update');
  assert.equal(mutateCalls[0][2], 'id_inbox_qa_001');
  assert.equal(mutateCalls[1][1], 'update');
  assert.equal(mutateCalls[1][2], 'id_board_001');

  const storedBoard = JSON.parse(driveStore.get('id_board_001').content.toString('utf8'));
  assert.equal(storedBoard.seats.session2.taskId, 'wave8d_s2_atomic_vessels_zerothree_20261222');
  assert.equal(storedBoard.seats.session_qa.status, 'PENDING');
  assert.equal(storedBoard.seats.session_qa.taskId, 'session_qa_visual_audit_20261222');
  assert.equal(storedBoard.seats.session_qa.expectedZipName, 'session_qa_visual_audit_20261222.zip');
  assert.equal(storedBoard.seats.session_qa.inboxFileId, 'id_inbox_qa_001');
  assert.equal(driveStore.get('id_inbox_qa_001').content.toString('utf8'), promptBody);

  // 4. status read-only reflects updated board state
  const st = await runStatus({ runner });
  assert.equal(st.boardValidation.ok, true);
  assert.equal(st.boardState.seats.session_qa.taskId, 'session_qa_visual_audit_20261222');

  fs.rmSync(tmp, { recursive: true, force: true });
});

test('watch-drive-whiteboard diffs cursors cleanly and ignores coordinator-owned files by default', () => {
  assert.equal(isCoordinatorOwnedFile(BOARD_STATE_FILENAME), true);
  assert.equal(isCoordinatorOwnedFile(PROTOCOL_FILENAME), true);
  assert.equal(isCoordinatorOwnedFile('INBOX_session_qa.md'), true);
  assert.equal(isCoordinatorOwnedFile('OUTBOX_session_qa.json'), false);
  assert.equal(isCoordinatorOwnedFile('session_qa_visual_audit_20261222.zip'), false);

  assert.equal(isAutoDownloadTarget('session_qa_visual_audit_20261222.zip'), true);
  assert.equal(isAutoDownloadTarget('OUTBOX_session_qa.json'), true);
  assert.equal(isAutoDownloadTarget('QA_FULL_CATALOG_REPORT.json'), true);
  assert.equal(isAutoDownloadTarget('QA_FULL_CATALOG_REPORT.md'), true);
  assert.equal(isAutoDownloadTarget('INBOX_session_qa.md'), false);

  const prev = {
    f1: { id: 'f1', name: 'wave7_s2.zip', folder: 'deliveries', folderId: DEFAULT_DELIVERIES_FOLDER_ID, modifiedTime: '2026-12-21T11:32:14Z', size: '100' },
  };
  const next = [
    { id: 'f1', name: 'wave7_s2.zip', folder: 'deliveries', folderId: DEFAULT_DELIVERIES_FOLDER_ID, modifiedTime: '2026-12-21T11:32:14Z', size: '100', isFolder: false },
    { id: 'f2', name: 'INBOX_session_qa.md', folder: 'whiteboard', folderId: DEFAULT_WHITEBOARD_FOLDER_ID, modifiedTime: '2026-12-22T04:10:00Z', size: '999', isFolder: false },
    { id: 'f3', name: 'OUTBOX_session_qa.json', folder: 'whiteboard', folderId: DEFAULT_WHITEBOARD_FOLDER_ID, modifiedTime: '2026-12-22T05:00:00Z', size: '250', isFolder: false },
  ];

  const d1 = diffDriveSnapshots(prev, next, { watchAll: false });
  assert.equal(d1.added.length, 2);
  assert.equal(d1.actionable.length, 1);
  assert.equal(d1.actionable[0].name, 'OUTBOX_session_qa.json');

  const d2 = diffDriveSnapshots(prev, next, { watchAll: true });
  assert.equal(d2.actionable.length, 2);
});

test('watch-drive-whiteboard --seed-state, --once, --auto-download, and continuous loop work deterministically offline', async () => {
  const tmp = makeTmpDir();
  const statePath = path.join(tmp, 'cursor.json');
  const dlDir = path.join(tmp, 'downloads');

  const zipBytes = Buffer.from('PK\x03\x04mock-zip-payload');
  const outboxBytes = Buffer.from(
    JSON.stringify({
      seat: 'session_qa',
      taskId: 'session_qa_visual_audit_20261222',
      status: 'DONE',
      zipName: 'session_qa_visual_audit_20261222.zip',
      sha256: sha256Buffer(zipBytes),
      fileCount: 95,
      summary: 'All 6 non-quadruped tracks audited',
      completedAt: '2026-12-22T06:00:00Z',
    })
  );
  const qaMdBytes = Buffer.from('# QA Full Catalog Report\nAll categories audited.\n');

  let phase = 0;
  const mockContents = new Map([
    ['zip_new', zipBytes],
    ['ob_new', outboxBytes],
    ['qa_md_new', qaMdBytes],
  ]);

  const runner = createGdriveRunner({
    minSpacingMs: 0,
    sleepFn: async () => {},
    execFn: async (args) => {
      const [ns, cmd] = args;
      if (ns === 'readonly' && cmd === 'ls') {
        const folderId = args[2];
        if (folderId === DEFAULT_DELIVERIES_FOLDER_ID) {
          const base = [
            { id: 'zip_old', name: 'wave7_old.zip', mimeType: 'application/zip', modifiedTime: '2026-12-21T11:00:00Z', size: '500' },
          ];
          if (phase >= 2) {
            base.push(
              { id: 'zip_new', name: 'session_qa_visual_audit_20261222.zip', mimeType: 'application/zip', modifiedTime: '2026-12-22T06:00:00Z', size: String(zipBytes.byteLength) },
              { id: 'qa_md_new', name: 'QA_FULL_CATALOG_REPORT.md', mimeType: 'text/markdown', modifiedTime: '2026-12-22T06:00:05Z', size: String(qaMdBytes.byteLength) }
            );
          }
          return { stdout: JSON.stringify(base), stderr: '' };
        }
        if (folderId === DEFAULT_WHITEBOARD_FOLDER_ID) {
          const wb = [
            { id: 'wb_board', name: BOARD_STATE_FILENAME, mimeType: 'application/json', modifiedTime: '2026-12-22T04:15:00Z', size: '1200' },
          ];
          if (phase >= 2) {
            wb.push({ id: 'ob_new', name: 'OUTBOX_session_qa.json', mimeType: 'application/json', modifiedTime: '2026-12-22T06:00:10Z', size: String(outboxBytes.byteLength) });
          }
          return { stdout: JSON.stringify(wb), stderr: '' };
        }
      }
      if (ns === 'readonly' && cmd === 'download') {
        const id = args[2];
        const outPath = args[args.indexOf('--out') + 1];
        fs.writeFileSync(outPath, mockContents.get(id));
        return { stdout: '', stderr: '' };
      }
      throw new Error(`Unexpected mock call: ${args.join(' ')}`);
    },
  });

  // Phase 0: seed initial cursor without waking
  const seeded = await pollOnce({
    runner,
    statePath,
    seedState: true,
    autoDownloadDir: dlDir,
  });
  assert.equal(seeded.seeded, true);
  assert.equal(seeded.woke, false);
  assert.equal(seeded.trackedFilesCount, 2);
  assert.equal(Object.keys(loadWatchState(statePath).files).length, 2);

  // Phase 1: poll idle -> woke=false, no downloads
  phase = 1;
  const idle = await pollOnce({
    runner,
    statePath,
    autoDownloadDir: dlDir,
  });
  assert.equal(idle.woke, false);
  assert.equal(idle.changedCount, 0);
  assert.equal(idle.downloads.length, 0);

  // Phase 2: new ZIP + QA report + OUTBOX appear -> woke=true, all 3 downloaded and verified
  phase = 2;
  const woke = await pollOnce({
    runner,
    statePath,
    autoDownloadDir: dlDir,
    verifyZipFn: async () => ({ ok: true, summary: 'No errors detected in compressed data' }),
  });
  assert.equal(woke.woke, true);
  assert.equal(woke.changedCount, 3);
  assert.equal(woke.downloads.length, 3);

  const zipDl = woke.downloads.find((d) => d.name === 'session_qa_visual_audit_20261222.zip');
  assert.ok(zipDl);
  assert.equal(zipDl.sha256, sha256Buffer(zipBytes));
  assert.equal(zipDl.zipVerification.ok, true);

  const obDl = woke.downloads.find((d) => d.name === 'OUTBOX_session_qa.json');
  assert.ok(obDl);
  assert.equal(obDl.outboxValidation.ok, true);
  assert.equal(obDl.outbox.status, 'DONE');

  // Phase 3: immediate next poll with unchanged Drive -> idle again (cursor persisted!)
  const after = await pollOnce({ runner, statePath, autoDownloadDir: dlDir });
  assert.equal(after.woke, false);
  assert.equal(after.changedCount, 0);

  // Continuous loop test: poll 1 idle -> poll 2 transient error -> poll 3 new update wakes loop
  const loopStatePath = path.join(tmp, 'loop_cursor.json');
  await pollOnce({ runner, statePath: loopStatePath, seedState: true });
  let loopCalls = 0;
  const loopSleeps = [];
  const loopRunner = createGdriveRunner({
    minSpacingMs: 0,
    maxAttempts: 1,
    sleepFn: async () => {},
    execFn: async (args) => {
      if (args[2] === DEFAULT_DELIVERIES_FOLDER_ID) {
        loopCalls += 1;
        if (loopCalls === 2) throw new Error('transient network blip');
        const rows = [
          { id: 'zip_old', name: 'wave7_old.zip', mimeType: 'application/zip', modifiedTime: '2026-12-21T11:00:00Z', size: '500' },
        ];
        if (loopCalls >= 3) {
          rows.push({ id: 'zip_loop', name: 'wave8_done.zip', mimeType: 'application/zip', modifiedTime: '2026-12-22T07:00:00Z', size: '777' });
        }
        return { stdout: JSON.stringify(rows), stderr: '' };
      }
      return { stdout: '[]', stderr: '' };
    },
  });

  const loopRes = await runWatchLoop({
    runner: loopRunner,
    statePath: loopStatePath,
    intervalSec: 120,
    quiet: true,
    sleepFn: async (ms) => loopSleeps.push(ms),
  });
  assert.equal(loopRes.woke, true);
  assert.equal(loopRes.polls, 3);
  assert.deepEqual(loopSleeps, [120000, 120000]);
  assert.equal(loopRes.events[0].name, 'wave8_done.zip');

  fs.rmSync(tmp, { recursive: true, force: true });
});

test('parseMutateIdOutput and parseLsOutput handle BOTH JSON and live gdrive plain-text outputs', async () => {
  // 1. Plain-text Uploaded / Updated / Created folder lines from real gdrive CLI
  const up = parseMutateIdOutput('Uploaded: INBOX_session_qa.md (ID: 1abcXYZ_987-654)\n');
  assert.equal(up.id, '1abcXYZ_987-654');
  assert.equal(up.name, 'INBOX_session_qa.md');

  const upd = parseMutateIdOutput('Updated: BOARD_STATE.json (ID: 1y3Jz55zefMb339oZaIpwrKqW5X0Kuzd1)\n');
  assert.equal(upd.id, '1y3Jz55zefMb339oZaIpwrKqW5X0Kuzd1');
  assert.equal(upd.name, 'BOARD_STATE.json');

  const mk = parseMutateIdOutput('Created folder: whiteboard (ID: 1ArLHbUSmdMVS1eJA6ew3W81HkxnlOmOB)\n');
  assert.equal(mk.id, '1ArLHbUSmdMVS1eJA6ew3W81HkxnlOmOB');
  assert.equal(mk.name, 'whiteboard');

  // 2. JSON output still works cleanly
  const js = parseMutateIdOutput(JSON.stringify({ id: '1jsonId999', name: 'OUTBOX_session_qa.json' }));
  assert.equal(js.id, '1jsonId999');
  assert.equal(js.name, 'OUTBOX_session_qa.json');

  // 3. Plain-text ls table fallback works cleanly (used by both whiteboard-cli and watch-drive-whiteboard)
  const plainLs = [
    'ID                                 NAME                                       TYPE                                     SIZE      MODIFIED',
    '-------------------------------------------------------------------------------------------------------------------------------------------',
    '1ArLHbUSmdMVS1eJA6ew3W81HkxnlOmOB  whiteboard                                 application/vnd.google-apps.folder       0         2026-12-22T04:03:00Z',
    '1EgwkC1Yo4Fjai1jVraSC8NsreNU2ROq6  wave8a_s4_creatures_20261222.zip           application/zip                          1517636   2026-12-22T04:09:59Z',
    '1CUM_BV5jvoRM2FGftMOHiAhln9esZpEm  OUTBOX_session4.json                       application/json                         666       2026-12-22T04:10:42Z',
  ].join('\n');
  const rows = parseLsOutput(plainLs);
  assert.equal(rows.length, 3);
  assert.equal(rows[0].isFolder, true);
  assert.equal(rows[0].name, 'whiteboard');
  assert.equal(rows[1].id, '1EgwkC1Yo4Fjai1jVraSC8NsreNU2ROq6');
  assert.equal(rows[1].size, '1517636');
  assert.equal(rows[2].name, 'OUTBOX_session4.json');

  // 4. End-to-end runner publish with plain-text `Uploaded:` and `Updated:` stdout
  const tmp = makeTmpDir();
  const promptPath = path.join(tmp, 'prompt.md');
  fs.writeFileSync(promptPath, '# Plain-text mutate test\n', 'utf8');
  const existingBoard = createInitialBoardState({ updatedAt: '2026-12-22T04:00:00Z' });
  const runner = createGdriveRunner({
    minSpacingMs: 0,
    sleepFn: async () => {},
    execFn: async (args) => {
      const [ns, cmd] = args;
      if (ns === 'readonly' && cmd === 'ls') {
        return {
          stdout: JSON.stringify([
            { id: '1y3Jz55zefMb339oZaIpwrKqW5X0Kuzd1', name: BOARD_STATE_FILENAME, mimeType: 'application/json', modifiedTime: '2026-12-22T04:00:00Z', size: '1000' },
          ]),
          stderr: '',
        };
      }
      if (ns === 'readonly' && cmd === 'download') {
        const outPath = args[args.indexOf('--out') + 1];
        fs.writeFileSync(outPath, JSON.stringify(existingBoard), 'utf8');
        return { stdout: '', stderr: '' };
      }
      if (ns === 'mutate' && cmd === 'upload') {
        return { stdout: 'Uploaded: INBOX_session_qa.md (ID: 1plainInboxId777)\n', stderr: '' };
      }
      if (ns === 'mutate' && cmd === 'update') {
        return { stdout: 'Updated: BOARD_STATE.json (ID: 1y3Jz55zefMb339oZaIpwrKqW5X0Kuzd1)\n', stderr: '' };
      }
      throw new Error(`Unexpected args: ${args.join(' ')}`);
    },
  });

  const pub = await runPublish({
    runner,
    seat: 'session_qa',
    taskId: 'session_qa_visual_audit_20261222',
    promptPath,
    apply: true,
  });
  assert.equal(pub.actions[0].op, 'upload');
  assert.equal(pub.actions[0].fileId, '1plainInboxId777');
  assert.equal(pub.boardState.seats.session_qa.inboxFileId, '1plainInboxId777');
  assert.equal(pub.actions[1].op, 'update');
  assert.equal(pub.actions[1].fileId, '1y3Jz55zefMb339oZaIpwrKqW5X0Kuzd1');

  fs.rmSync(tmp, { recursive: true, force: true });
});
