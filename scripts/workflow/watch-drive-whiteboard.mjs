#!/usr/bin/env node
/**
 * @file scripts/workflow/watch-drive-whiteboard.mjs
 * True 0-token local background poller for `DoD_Cloud_Deliveries` + `whiteboard/`.
 *
 * Polls `gdrive readonly ls` on both folders every `--interval 120` seconds
 * (enforcing >= 4s spacing between consecutive Drive CLI calls and exponential
 * backoff 5s -> 15s -> 30s, max 4 tries on 403 rateLimitExceeded / 429).
 *
 * Reactive Wakeup Contract:
 *   - While idle, burns ZERO LLM tokens and stays silent on stdout.
 *   - Persists known `(id, name, modifiedTime, size, folder)` cursor to `--state <path>`.
 *   - When real new/changed cloud deliverables (`.zip`, `OUTBOX_*.json`, `QA_*.md/.json`,
 *     etc.) appear, optionally downloads them into `--auto-download <dir>`, verifies
 *     SHA-256 + `unzip -t` on ZIPs, prints ONE clean JSON event summary to stdout,
 *     and exits `0` so Antigravity wakes up reactively!
 *
 * CLI usage:
 *   node scripts/workflow/watch-drive-whiteboard.mjs --state /tmp/wb_state.json --interval 120 --auto-download /tmp/wb_downloads
 *   node scripts/workflow/watch-drive-whiteboard.mjs --state /tmp/wb_state.json --seed-state --once
 *   node scripts/workflow/watch-drive-whiteboard.mjs --state /tmp/wb_state.json --once --auto-download /tmp/wb_downloads
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  BOARD_STATE_FILENAME,
  DEFAULT_DELIVERIES_FOLDER_ID,
  DEFAULT_MIN_SPACING_MS,
  DEFAULT_WHITEBOARD_FOLDER_ID,
  PROTOCOL_FILENAME,
  WHITEBOARD_FOLDER_NAME,
  createGdriveRunner,
  defaultSleep,
  sha256File,
  validateOutboxPayload,
} from './whiteboard-cli.mjs';

const __filename = fileURLToPath(import.meta.url);

export const DEFAULT_POLL_INTERVAL_SEC = 120;
export const WATCH_STATE_SCHEMA_VERSION = 1;

const COORDINATOR_OWNED_RE = /^(?:BOARD_STATE\.json|WHITEBOARD_PROTOCOL\.md|INBOX_[a-z0-9_]+\.md)$/i;
const AUTO_DOWNLOAD_RE = /(?:\.zip$|^OUTBOX_[a-z0-9_]+\.json$|^QA_.*\.(?:md|json)$)/i;

export function isCoordinatorOwnedFile(name) {
  return COORDINATOR_OWNED_RE.test(String(name || ''));
}

export function isAutoDownloadTarget(name) {
  return AUTO_DOWNLOAD_RE.test(String(name || ''));
}

export function loadWatchState(statePath) {
  if (!statePath || !fs.existsSync(statePath)) {
    return {
      schemaVersion: WATCH_STATE_SCHEMA_VERSION,
      initialized: false,
      updatedAt: null,
      files: {},
    };
  }
  const parsed = JSON.parse(fs.readFileSync(statePath, 'utf8'));
  return {
    schemaVersion: WATCH_STATE_SCHEMA_VERSION,
    initialized: true,
    updatedAt: parsed.updatedAt || null,
    files: parsed.files && typeof parsed.files === 'object' ? parsed.files : {},
  };
}

export function saveWatchState(statePath, state) {
  const abs = path.resolve(statePath);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  const tmp = `${abs}.${process.pid}.tmp`;
  const payload = {
    schemaVersion: WATCH_STATE_SCHEMA_VERSION,
    updatedAt: state.updatedAt || new Date().toISOString(),
    files: state.files || {},
  };
  fs.writeFileSync(tmp, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  fs.renameSync(tmp, abs);
}

/**
 * Diff previous cursor map (`id -> entry`) against newly polled list of entries.
 * Each entry has `{ id, name, folder, folderId, mimeType, modifiedTime, size, isFolder }`.
 */
export function diffDriveSnapshots(prevFilesMap, currentEntries, { watchAll = false } = {}) {
  const prev = prevFilesMap || {};
  const nextFiles = {};
  const added = [];
  const updated = [];
  const removed = [];

  for (const item of currentEntries) {
    if (!item || !item.id || item.isFolder) continue;
    const rec = {
      id: item.id,
      name: item.name,
      folder: item.folder,
      folderId: item.folderId,
      mimeType: item.mimeType || '',
      modifiedTime: item.modifiedTime || '',
      size: String(item.size ?? '0'),
    };
    nextFiles[rec.id] = rec;

    const old = prev[rec.id];
    if (!old) {
      added.push({ kind: 'added', ...rec });
    } else if (
      old.modifiedTime !== rec.modifiedTime ||
      String(old.size ?? '0') !== rec.size ||
      old.name !== rec.name ||
      old.folder !== rec.folder
    ) {
      updated.push({
        kind: 'updated',
        ...rec,
        previous: {
          name: old.name,
          modifiedTime: old.modifiedTime,
          size: old.size,
          folder: old.folder,
        },
      });
    }
  }

  for (const [id, old] of Object.entries(prev)) {
    if (!nextFiles[id]) {
      removed.push({ kind: 'removed', ...old });
    }
  }

  const actionable = [...added, ...updated].filter(
    (ev) => watchAll || !isCoordinatorOwnedFile(ev.name)
  );

  return {
    nextFiles,
    added,
    updated,
    removed,
    actionable,
  };
}

export function defaultVerifyZip(zipPath) {
  return new Promise((resolve) => {
    execFile(
      'unzip',
      ['-t', zipPath],
      { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024, timeout: 60000 },
      (err, stdout, stderr) => {
        if (err) {
          resolve({
            ok: false,
            error: (stderr || stdout || err.message || '').trim().slice(0, 400),
          });
          return;
        }
        const lines = String(stdout || '').trim().split(/\r?\n/);
        resolve({
          ok: true,
          summary: lines[lines.length - 1] || 'No errors detected',
        });
      }
    );
  });
}

function safeFileName(name) {
  return path.basename(String(name || 'unnamed')).replace(/[^a-zA-Z0-9._-]/g, '_');
}

export async function pollOnce({
  runner,
  deliveriesFolderId = DEFAULT_DELIVERIES_FOLDER_ID,
  whiteboardFolderId = DEFAULT_WHITEBOARD_FOLDER_ID,
  statePath,
  autoDownloadDir = null,
  seedState = false,
  watchAll = false,
  verifyZipFn = defaultVerifyZip,
  nowIso = new Date().toISOString(),
} = {}) {
  const prevState = loadWatchState(statePath);

  // 1. Poll deliveries root folder
  const rootItems = await runner.ls(deliveriesFolderId);
  let resolvedWhiteboardId = whiteboardFolderId;
  if (!resolvedWhiteboardId) {
    const wbFolder = rootItems.find((f) => f.isFolder && f.name === WHITEBOARD_FOLDER_NAME);
    resolvedWhiteboardId = wbFolder?.id || null;
  }

  // 2. Poll whiteboard subfolder (runner automatically enforces >= 4s spacing)
  const wbItems = resolvedWhiteboardId ? await runner.ls(resolvedWhiteboardId) : [];

  const combined = [
    ...rootItems
      .filter((f) => !f.isFolder)
      .map((f) => ({ ...f, folder: 'deliveries', folderId: deliveriesFolderId })),
    ...wbItems
      .filter((f) => !f.isFolder)
      .map((f) => ({ ...f, folder: 'whiteboard', folderId: resolvedWhiteboardId })),
  ];

  const diff = diffDriveSnapshots(prevState.files, combined, { watchAll });

  // Seed mode: capture baseline snapshot without waking or downloading
  if (seedState) {
    saveWatchState(statePath, { updatedAt: nowIso, files: diff.nextFiles });
    return {
      schemaVersion: WATCH_STATE_SCHEMA_VERSION,
      polledAt: nowIso,
      seeded: true,
      woke: false,
      deliveriesFolderId,
      whiteboardFolderId: resolvedWhiteboardId,
      trackedFilesCount: Object.keys(diff.nextFiles).length,
      changedCount: 0,
      events: [],
      downloads: [],
      statePath: path.resolve(statePath),
    };
  }

  const downloads = [];
  if (autoDownloadDir && diff.actionable.length > 0) {
    const dlRoot = path.resolve(autoDownloadDir);
    fs.mkdirSync(dlRoot, { recursive: true });

    for (const ev of diff.actionable) {
      if (!isAutoDownloadTarget(ev.name)) continue;
      const targetPath = path.join(dlRoot, safeFileName(ev.name));
      await runner.download(ev.id, targetPath);
      const bytes = fs.statSync(targetPath).size;
      const sha256 = sha256File(targetPath);
      const record = {
        id: ev.id,
        name: ev.name,
        folder: ev.folder,
        kind: ev.kind,
        localPath: targetPath,
        bytes,
        sha256,
      };
      if (ev.name.toLowerCase().endsWith('.zip')) {
        record.zipVerification = await verifyZipFn(targetPath);
      } else if (/^OUTBOX_[a-z0-9_]+\.json$/i.test(ev.name)) {
        try {
          const parsed = JSON.parse(fs.readFileSync(targetPath, 'utf8'));
          record.outboxValidation = validateOutboxPayload(parsed);
          record.outbox = parsed;
        } catch (err) {
          record.outboxValidation = { ok: false, errors: [err.message] };
        }
      }
      downloads.push(record);
    }
  }

  // Persist cursor ONLY after downloads/verification succeed so failed downloads retry next cycle
  saveWatchState(statePath, { updatedAt: nowIso, files: diff.nextFiles });

  return {
    schemaVersion: WATCH_STATE_SCHEMA_VERSION,
    polledAt: nowIso,
    seeded: false,
    woke: diff.actionable.length > 0,
    deliveriesFolderId,
    whiteboardFolderId: resolvedWhiteboardId,
    trackedFilesCount: Object.keys(diff.nextFiles).length,
    changedCount: diff.actionable.length,
    ignoredCoordinatorChanges: diff.added.length + diff.updated.length - diff.actionable.length,
    removedCount: diff.removed.length,
    events: diff.actionable,
    downloads,
    statePath: path.resolve(statePath),
  };
}

export async function runWatchLoop({
  runner,
  deliveriesFolderId = DEFAULT_DELIVERIES_FOLDER_ID,
  whiteboardFolderId = DEFAULT_WHITEBOARD_FOLDER_ID,
  statePath,
  intervalSec = DEFAULT_POLL_INTERVAL_SEC,
  autoDownloadDir = null,
  once = false,
  seedState = false,
  watchAll = false,
  maxPolls = 0,
  quiet = false,
  sleepFn = defaultSleep,
  verifyZipFn = defaultVerifyZip,
} = {}) {
  const pollIntervalMs = Math.max(1000, Number(intervalSec || DEFAULT_POLL_INTERVAL_SEC) * 1000);
  let polls = 0;

  while (true) {
    polls += 1;
    try {
      const report = await pollOnce({
        runner,
        deliveriesFolderId,
        whiteboardFolderId,
        statePath,
        autoDownloadDir,
        seedState: seedState && polls === 1,
        watchAll,
        verifyZipFn,
      });

      if (once || report.woke || (maxPolls > 0 && polls >= maxPolls)) {
        return { ...report, polls };
      }
      if (!quiet) {
        console.error(
          `[watch-drive-whiteboard] poll #${polls} idle (tracked=${report.trackedFilesCount}), sleeping ${intervalSec}s`
        );
      }
    } catch (err) {
      if (once || (maxPolls > 0 && polls >= maxPolls)) {
        throw err;
      }
      if (!quiet) {
        console.error(
          `[watch-drive-whiteboard] poll #${polls} transient error, backing off ${intervalSec}s: ${err.message}`
        );
      }
    }

    await sleepFn(pollIntervalMs);
  }
}

export function parseWatcherArgs(argv) {
  const opts = {
    folder: DEFAULT_DELIVERIES_FOLDER_ID,
    whiteboardFolder: DEFAULT_WHITEBOARD_FOLDER_ID,
    interval: DEFAULT_POLL_INTERVAL_SEC,
    spacingMs: DEFAULT_MIN_SPACING_MS,
    state: '.whiteboard_watch_state.json',
    autoDownload: null,
    once: false,
    seedState: false,
    watchAll: false,
    maxPolls: 0,
    quiet: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const tok = argv[i];
    if (tok === '--help' || tok === '-h') opts.help = true;
    else if (tok === '--once') opts.once = true;
    else if (tok === '--seed-state') opts.seedState = true;
    else if (tok === '--watch-all') opts.watchAll = true;
    else if (tok === '--quiet') opts.quiet = true;
    else if (tok === '--folder') opts.folder = argv[++i] || DEFAULT_DELIVERIES_FOLDER_ID;
    else if (tok === '--whiteboard-folder') opts.whiteboardFolder = argv[++i] || DEFAULT_WHITEBOARD_FOLDER_ID;
    else if (tok === '--interval') opts.interval = Number(argv[++i] || DEFAULT_POLL_INTERVAL_SEC);
    else if (tok === '--spacing-ms') opts.spacingMs = Number(argv[++i] || DEFAULT_MIN_SPACING_MS);
    else if (tok === '--state') opts.state = argv[++i] || opts.state;
    else if (tok === '--auto-download') opts.autoDownload = argv[++i] || null;
    else if (tok === '--max-polls') opts.maxPolls = Number(argv[++i] || 0);
    else throw new Error(`Unknown CLI argument: ${tok}`);
  }

  return opts;
}

function printUsage() {
  console.log([
    '0-Token Google Drive Shared Whiteboard Background Poller',
    '',
    'Usage:',
    '  node scripts/workflow/watch-drive-whiteboard.mjs [options]',
    '',
    'Options:',
    `  --folder <id>              Deliveries folder ID (default: ${DEFAULT_DELIVERIES_FOLDER_ID})`,
    `  --whiteboard-folder <id>   Whiteboard subfolder ID (default: ${DEFAULT_WHITEBOARD_FOLDER_ID})`,
    `  --interval <sec>           Poll interval in seconds (default: ${DEFAULT_POLL_INTERVAL_SEC})`,
    `  --spacing-ms <ms>          Minimum spacing between Drive CLI calls (default: ${DEFAULT_MIN_SPACING_MS})`,
    '  --state <path>             Persistent JSON cursor path (default: .whiteboard_watch_state.json)',
    '  --auto-download <dir>      Download new/updated .zip, OUTBOX_*.json, QA_*.md/.json and verify SHA-256 + unzip -t',
    '  --once                     Run a single poll cycle and exit 0 with JSON summary',
    '  --seed-state               Capture current Drive snapshot into --state without waking or downloading',
    `  --watch-all                Wake on coordinator files too (${BOARD_STATE_FILENAME}, ${PROTOCOL_FILENAME}, INBOX_*.md)`,
    '  --max-polls <N>            Stop after N polls even if idle (0 = unlimited)',
    '  --quiet                    Suppress stderr idle heartbeats',
  ].join('\n'));
}

async function main() {
  const opts = parseWatcherArgs(process.argv.slice(2));
  if (opts.help) {
    printUsage();
    return;
  }

  const runner = createGdriveRunner({
    minSpacingMs: opts.spacingMs,
    onRetry: ({ attempt, maxAttempts, delayMs, error }) => {
      if (!opts.quiet) {
        console.error(
          `[watch-drive-whiteboard] rate-limited (attempt ${attempt}/${maxAttempts}), retrying in ${delayMs}ms: ${error}`
        );
      }
    },
  });

  const report = await runWatchLoop({
    runner,
    deliveriesFolderId: opts.folder,
    whiteboardFolderId: opts.whiteboardFolder,
    statePath: opts.state,
    intervalSec: opts.interval,
    autoDownloadDir: opts.autoDownload,
    once: opts.once,
    seedState: opts.seedState,
    watchAll: opts.watchAll,
    maxPolls: opts.maxPolls,
    quiet: opts.quiet,
  });

  console.log(JSON.stringify(report, null, 2));
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main().catch((err) => {
    console.error(`[watch-drive-whiteboard] ERROR: ${err instanceof Error ? err.message : String(err)}`);
    process.exitCode = 1;
  });
}
