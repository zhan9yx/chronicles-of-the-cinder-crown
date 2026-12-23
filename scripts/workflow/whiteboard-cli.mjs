#!/usr/bin/env node
/**
 * @file scripts/workflow/whiteboard-cli.mjs
 * Pure Node ESM (zero external deps) Google Drive Shared Whiteboard CLI.
 *
 * Exchanges tasks (`INBOX_<seat>.md`), shared state (`BOARD_STATE.json`),
 * protocol docs (`WHITEBOARD_PROTOCOL.md`), and status (`OUTBOX_<seat>.json`)
 * between local Antigravity and Gemini Web cloud sessions via bare `gdrive` CLI.
 *
 * Reliability & Quota Protection:
 *   - Enforces >= 4,000 ms minimum spacing between consecutive `gdrive` calls.
 *   - Exponential-backoff retry (5s -> 15s -> 30s, max 4 attempts) on Drive
 *     `403 rateLimitExceeded` / `RATE_LIMIT_EXCEEDED` / `429` / `userRateLimitExceeded`.
 *   - Dry-run by default: NEVER calls `gdrive mutate` unless `--apply` is explicitly passed.
 *   - Preserves existing Drive file IDs via `gdrive mutate update` whenever a file
 *     already exists in `whiteboard/`.
 *
 * Subcommands:
 *   node scripts/workflow/whiteboard-cli.mjs init-plan [--folder <id>] [--whiteboard-folder <id>] [--out-dir <dir>] [--apply] [--json]
 *   node scripts/workflow/whiteboard-cli.mjs publish --seat <seat> --task-id <id> --prompt <file> [--folder <id>] [--whiteboard-folder <id>] [--notes <text>] [--apply] [--json]
 *   node scripts/workflow/whiteboard-cli.mjs status [--folder <id>] [--whiteboard-folder <id>] [--json]
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);

export const DEFAULT_DELIVERIES_FOLDER_ID = '10C0gjE-I3sTjjeEKlxRoy2SsAmhki1qF';
export const DEFAULT_WHITEBOARD_FOLDER_ID = '1ArLHbUSmdMVS1eJA6ew3W81HkxnlOmOB';
export const WHITEBOARD_SCHEMA_VERSION = 1;
export const WHITEBOARD_FOLDER_NAME = 'whiteboard';
export const BOARD_STATE_FILENAME = 'BOARD_STATE.json';
export const PROTOCOL_FILENAME = 'WHITEBOARD_PROTOCOL.md';

export const LEGACY_SEATS = Object.freeze(['session2', 'session4', 'session5', 'session_qa']);
export const VALID_SEATS = Object.freeze(['session2', 'session4', 'session5', 'session_qa', 'session_builder']);
export const VALID_SEAT_STATUSES = Object.freeze([
  'PREPARING',
  'PENDING',
  'CLAIMED',
  'WORKING',
  'DONE',
  'BLOCKED',
  'REVIEWED',
  'IDLE',
  'RETIRED',
]);
export const VALID_OUTBOX_STATUSES = Object.freeze([
  'CLAIMED',
  'WORKING',
  'DONE',
  'BLOCKED',
  'IDLE',
]);

export const DEFAULT_MIN_SPACING_MS = 4000;
export const DEFAULT_RETRY_BACKOFF_MS = Object.freeze([5000, 15000, 30000]);
export const DEFAULT_MAX_ATTEMPTS = 4;

const RATE_LIMIT_RE = /rateLimitExceeded|RATE_LIMIT_EXCEEDED|userRateLimitExceeded|defaultPerMinutePerProject|quotaExceeded|Too Many Requests|\b429\b/i;
const FOLDER_MIME_TYPE = 'application/vnd.google-apps.folder';

export function isRateLimitError(errOrText) {
  if (!errOrText) return false;
  const text = typeof errOrText === 'string'
    ? errOrText
    : [errOrText.message, errOrText.stderr, errOrText.stdout, errOrText.code].filter(Boolean).join('\n');
  return RATE_LIMIT_RE.test(text);
}

export function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

export function sha256File(filePath) {
  return sha256Buffer(fs.readFileSync(filePath));
}

export function defaultSleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));
}

export function defaultExecGdrive(args, options = {}) {
  return new Promise((resolve, reject) => {
    execFile(
      'gdrive',
      args,
      {
        encoding: 'utf8',
        maxBuffer: 16 * 1024 * 1024,
        timeout: options.timeoutMs ?? 60000,
      },
      (err, stdout, stderr) => {
        if (err) {
          const wrapped = new Error(
            `gdrive ${args.join(' ')} failed: ${stderr?.trim() || err.message}`
          );
          wrapped.cause = err;
          wrapped.code = err.code;
          wrapped.stdout = stdout || '';
          wrapped.stderr = stderr || '';
          reject(wrapped);
          return;
        }
        resolve({ stdout: stdout || '', stderr: stderr || '' });
      }
    );
  });
}

export function parseMutateIdOutput(raw, context = 'mutate') {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return { id: null, name: null, raw: '' };

  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        const id = parsed.id || parsed.fileId || parsed.file?.id || null;
        const name = parsed.name || parsed.file?.name || null;
        return { ...parsed, id: id ? String(id) : null, name: name ? String(name) : null };
      }
      return { id: null, name: null, parsed };
    } catch {
      // Fall through to plain-text parsing if output only looked JSON-like
    }
  }

  const labeledMatch = /(?:Uploaded|Updated|Created folder|Created|Copied|Moved|Renamed)\s*:\s*([^\r\n(]+?)\s*\(ID:\s*([A-Za-z0-9_-]+)\)/i.exec(trimmed);
  if (labeledMatch) {
    return {
      id: labeledMatch[2],
      name: labeledMatch[1].trim(),
      raw: trimmed,
    };
  }

  const parenIdMatch = /\(ID:\s*([A-Za-z0-9_-]+)\)/i.exec(trimmed);
  if (parenIdMatch) {
    return {
      id: parenIdMatch[1],
      name: null,
      raw: trimmed,
    };
  }

  const genericIdMatch = /\bID\s*:\s*([A-Za-z0-9_-]{8,})\b/i.exec(trimmed);
  if (genericIdMatch) {
    return {
      id: genericIdMatch[1],
      name: null,
      raw: trimmed,
    };
  }

  throw new Error(`Failed to parse gdrive mutate output (${context}): ${trimmed.slice(0, 200)}`);
}

export function parseLsOutput(raw, context = 'ls') {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return [];

  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      const arr = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.files)
          ? parsed.files
          : Array.isArray(parsed?.items)
            ? parsed.items
            : [];
      return arr
        .filter((item) => item && typeof item === 'object' && typeof item.id === 'string')
        .map((item) => ({
          id: item.id,
          name: String(item.name || ''),
          mimeType: String(item.mimeType || ''),
          modifiedTime: item.modifiedTime ? String(item.modifiedTime) : '',
          size: item.size !== undefined && item.size !== null ? String(item.size) : '0',
          isFolder: item.mimeType === FOLDER_MIME_TYPE,
        }));
    } catch (err) {
      throw new Error(`Failed to parse gdrive JSON ls output (${context}): ${err.message}`);
    }
  }

  // Plain-text table fallback (e.g. `gdrive readonly ls` without --json)
  const lines = trimmed.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const items = [];
  const isoRe = /^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?Z?)?$/;
  const idTokenRe = /^[A-Za-z0-9_-]{10,}$/;

  for (const line of lines) {
    if (/^[-=+_\s]+$/.test(line)) continue;
    if (/^(?:ID|NAME)\b/i.test(line) && /\b(?:NAME|TYPE|SIZE|MODIFIED|MIME)\b/i.test(line)) continue;
    if (/^(?:No files|Total\b|\d+\s+files?\b)/i.test(line)) continue;

    // Support both parenthesized `(ID: ...)` lines and column-aligned tables
    const paren = /^([^\r\n(]+?)\s*\(ID:\s*([A-Za-z0-9_-]+)\)/i.exec(line);
    if (paren) {
      items.push({
        id: paren[2],
        name: paren[1].trim(),
        mimeType: '',
        modifiedTime: '',
        size: '0',
        isFolder: false,
      });
      continue;
    }

    const cols = line.split(/\t+|\s{2,}/).map((c) => c.trim()).filter(Boolean);
    if (cols.length < 2) continue;

    const firstIsId = idTokenRe.test(cols[0]) && !cols[0].includes('.');
    const secondIsId = idTokenRe.test(cols[1]) && !cols[1].includes('.');
    const id = firstIsId ? cols[0] : (secondIsId ? cols[1] : null);
    const name = firstIsId ? cols[1] : (secondIsId ? cols[0] : null);
    if (!id || !name) continue;

    let mimeType = '';
    let modifiedTime = '';
    let size = '0';
    let isFolder = false;
    for (const col of cols.slice(2)) {
      if (col === FOLDER_MIME_TYPE || /^folder$|^dir$/i.test(col)) {
        mimeType = FOLDER_MIME_TYPE;
        isFolder = true;
      } else if (col.includes('/')) {
        mimeType = col;
      } else if (isoRe.test(col)) {
        modifiedTime = col;
      } else if (/^\d+$/.test(col)) {
        size = col;
      }
    }
    items.push({ id, name, mimeType, modifiedTime, size, isFolder });
  }

  return items;
}

/**
 * Create a rate-limit-safe `gdrive` runner with >= 4s spacing and
 * 5s -> 15s -> 30s (max 4 attempts) exponential backoff.
 */
export function createGdriveRunner(opts = {}) {
  const execFn = opts.execFn || defaultExecGdrive;
  const sleepFn = opts.sleepFn || defaultSleep;
  const nowFn = opts.nowFn || (() => Date.now());
  const minSpacingMs = Math.max(0, Number(opts.minSpacingMs ?? DEFAULT_MIN_SPACING_MS));
  const retryBackoffMs = Array.isArray(opts.retryBackoffMs)
    ? opts.retryBackoffMs
    : [...DEFAULT_RETRY_BACKOFF_MS];
  const maxAttempts = Math.max(1, Number(opts.maxAttempts ?? DEFAULT_MAX_ATTEMPTS));
  const onRetry = typeof opts.onRetry === 'function' ? opts.onRetry : null;

  let lastCallEndMs = null;

  async function invoke(args, callOpts = {}) {
    let attempt = 0;
    while (attempt < maxAttempts) {
      attempt += 1;
      if (lastCallEndMs !== null && minSpacingMs > 0) {
        const elapsed = nowFn() - lastCallEndMs;
        if (elapsed < minSpacingMs) {
          await sleepFn(minSpacingMs - elapsed);
        }
      }
      try {
        const res = await execFn(args, callOpts);
        lastCallEndMs = nowFn();
        return res;
      } catch (err) {
        lastCallEndMs = nowFn();
        const rateLimited = isRateLimitError(err);
        if (!rateLimited || attempt >= maxAttempts) {
          throw err;
        }
        const delayMs = retryBackoffMs[Math.min(attempt - 1, retryBackoffMs.length - 1)] ?? 30000;
        if (onRetry) {
          onRetry({ attempt, maxAttempts, delayMs, args, error: err.message });
        }
        await sleepFn(delayMs);
      }
    }
    throw new Error('Exhausted gdrive retry attempts');
  }

  function parseJsonOutput(raw, context) {
    const trimmed = String(raw || '').trim();
    if (!trimmed) return null;
    try {
      return JSON.parse(trimmed);
    } catch (err) {
      throw new Error(`Failed to parse gdrive JSON output (${context}): ${err.message}`);
    }
  }

  return {
    minSpacingMs,
    maxAttempts,
    retryBackoffMs,
    invoke,

    async ls(folderId, { max = 0 } = {}) {
      const args = ['readonly', 'ls'];
      if (folderId) args.push(folderId);
      if (max > 0) args.push('--max', String(max));
      args.push('--json');
      const { stdout } = await invoke(args);
      return parseLsOutput(stdout, `ls ${folderId || 'root'}`);
    },

    async info(fileId) {
      const { stdout } = await invoke(['readonly', 'info', fileId, '--json']);
      return parseJsonOutput(stdout, `info ${fileId}`);
    },

    async download(fileId, outPath) {
      fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
      await invoke(['readonly', 'download', fileId, '--out', outPath]);
      return outPath;
    },

    async mkdir(name, parentId) {
      const args = ['mutate', 'mkdir', name];
      if (parentId) args.push('--parent', parentId);
      args.push('--json');
      const { stdout } = await invoke(args);
      return parseMutateIdOutput(stdout, `mkdir ${name}`);
    },

    async upload(localPath, { parentId, mimeType } = {}) {
      const args = ['mutate', 'upload', localPath];
      if (parentId) args.push('--parent', parentId);
      if (mimeType) args.push('--mime-type', mimeType);
      args.push('--json');
      const { stdout } = await invoke(args);
      return parseMutateIdOutput(stdout, `upload ${path.basename(localPath)}`);
    },

    async update(fileId, localPath, { mimeType } = {}) {
      const args = ['mutate', 'update', fileId, localPath];
      if (mimeType) args.push('--mime-type', mimeType);
      args.push('--json');
      const { stdout } = await invoke(args);
      return parseMutateIdOutput(stdout, `update ${fileId}`);
    },

    async upsertByName(folderId, existingFiles, name, localPath, { mimeType, dryRun = true } = {}) {
      const matches = (existingFiles || []).filter((f) => f.name === name && !f.isFolder);
      matches.sort((a, b) => String(b.modifiedTime).localeCompare(String(a.modifiedTime)));
      const existing = matches[0] || null;
      const bytes = fs.existsSync(localPath) ? fs.statSync(localPath).size : 0;
      const sha256 = fs.existsSync(localPath) ? sha256File(localPath) : null;

      if (existing) {
        const plan = {
          op: 'update',
          name,
          fileId: existing.id,
          parentId: folderId,
          localPath,
          mimeType: mimeType || null,
          bytes,
          sha256,
          duplicateCount: matches.length > 1 ? matches.length - 1 : 0,
          applied: false,
        };
        if (dryRun) return plan;
        const result = await this.update(existing.id, localPath, { mimeType });
        return { ...plan, applied: true, fileId: result?.id || existing.id, result };
      }

      const plan = {
        op: 'upload',
        name,
        fileId: null,
        parentId: folderId,
        localPath,
        mimeType: mimeType || null,
        bytes,
        sha256,
        duplicateCount: 0,
        applied: false,
      };
      if (dryRun) return plan;
      const result = await this.upload(localPath, { parentId: folderId, mimeType });
      return { ...plan, applied: true, fileId: result?.id || null, result };
    },
  };
}

function escapeRegExp(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function seatInboxName(seat, wave = null) {
  const waveSuffix = typeof wave === 'string' && wave.trim() ? `_${wave.trim()}` : '';
  return `INBOX_${seat}${waveSuffix}.md`;
}

export function seatOutboxName(seat, wave = null) {
  const waveSuffix = typeof wave === 'string' && wave.trim() ? `_${wave.trim()}` : '';
  return `OUTBOX_${seat}${waveSuffix}.json`;
}

export function isValidSeatInboxName(seat, fileName) {
  if (!VALID_SEATS.includes(seat) || typeof fileName !== 'string') return false;
  const escaped = escapeRegExp(seat);
  return new RegExp(`^INBOX_${escaped}(?:_[A-Za-z0-9][A-Za-z0-9_-]*)?\\.md$`).test(fileName);
}

export function isValidSeatOutboxName(seat, fileName) {
  if (!VALID_SEATS.includes(seat) || typeof fileName !== 'string') return false;
  const escaped = escapeRegExp(seat);
  return new RegExp(`^OUTBOX_${escaped}(?:_[A-Za-z0-9][A-Za-z0-9_-]*)?\\.json$`).test(fileName);
}

export const DEFAULT_SEAT_LABELS = Object.freeze({
  session2: 'Session 2 (Buildings / Vessels / Wonders / Atomic)',
  session4: 'Session 4 (Creatures / Fauna / Eyes / Expressions)',
  session5: 'Session 5 (Garments / Props / Anti-Clone Resculpt)',
  session_qa: 'Session QA (Dedicated Read-Only Full-Catalog Visual Inspector)',
  session_builder: 'Session Builder (Unified Subagent-Capable Asset Factory)',
});

export function createDefaultSeatEntry(seat) {
  return {
    label: DEFAULT_SEAT_LABELS[seat] || seat,
    taskId: null,
    status: 'IDLE',
    inboxFile: seatInboxName(seat),
    outboxFile: seatOutboxName(seat),
    expectedZipName: null,
    inboxFileId: null,
    inboxSha256: null,
    outboxFileId: null,
    lastPublishedAt: null,
    lastDeliveredZip: null,
    notes: '',
  };
}

export function normalizeBoardState(state, {
  deliveriesFolderId,
  whiteboardFolderId,
  updatedAt,
  baseMainSha,
} = {}) {
  const base = state && typeof state === 'object' && !Array.isArray(state) ? state : {};
  const rawSeats = base.seats && typeof base.seats === 'object' && !Array.isArray(base.seats)
    ? base.seats
    : {};
  const seats = {};
  for (const [key, value] of Object.entries(rawSeats)) {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      seats[key] = { ...value };
    }
  }
  for (const seat of VALID_SEATS) {
    const existing = seats[seat];
    if (!existing) {
      seats[seat] = createDefaultSeatEntry(seat);
    } else {
      seats[seat] = {
        ...createDefaultSeatEntry(seat),
        ...existing,
        label: existing.label || DEFAULT_SEAT_LABELS[seat] || seat,
        inboxFile: existing.inboxFile ?? seatInboxName(seat),
        outboxFile: existing.outboxFile ?? seatOutboxName(seat),
      };
    }
  }
  const normalized = {
    ...base,
    schemaVersion: base.schemaVersion ?? WHITEBOARD_SCHEMA_VERSION,
    project: base.project || 'Chronicles of the Cinder Crown (dod)',
    deliveriesFolderId: deliveriesFolderId ?? base.deliveriesFolderId ?? DEFAULT_DELIVERIES_FOLDER_ID,
    whiteboardFolderId: whiteboardFolderId ?? base.whiteboardFolderId ?? DEFAULT_WHITEBOARD_FOLDER_ID,
    updatedAt: updatedAt ?? base.updatedAt ?? new Date().toISOString(),
    updatedBy: base.updatedBy || 'local_antigravity_coordinator',
    seats,
  };
  if (baseMainSha) {
    normalized.baseMainSha = baseMainSha;
  }
  return normalized;
}

export function createInitialBoardState({
  deliveriesFolderId = DEFAULT_DELIVERIES_FOLDER_ID,
  whiteboardFolderId = DEFAULT_WHITEBOARD_FOLDER_ID,
  updatedAt = new Date().toISOString(),
  baseMainSha = null,
} = {}) {
  const seats = {};
  for (const seat of VALID_SEATS) {
    seats[seat] = createDefaultSeatEntry(seat);
  }
  return {
    schemaVersion: WHITEBOARD_SCHEMA_VERSION,
    project: 'Chronicles of the Cinder Crown (dod)',
    deliveriesFolderId,
    whiteboardFolderId,
    updatedAt,
    updatedBy: 'local_antigravity_coordinator',
    ...(baseMainSha ? { baseMainSha } : {}),
    seats,
  };
}

export function validateBoardState(state) {
  const errors = [];
  if (!state || typeof state !== 'object' || Array.isArray(state)) {
    return { ok: false, errors: ['BOARD_STATE must be a JSON object'] };
  }
  if (state.schemaVersion !== WHITEBOARD_SCHEMA_VERSION) {
    errors.push(`Expected schemaVersion=${WHITEBOARD_SCHEMA_VERSION}, got ${state.schemaVersion}`);
  }
  if (typeof state.deliveriesFolderId !== 'string' || !state.deliveriesFolderId.trim()) {
    errors.push('deliveriesFolderId must be a non-empty string');
  }
  if (typeof state.whiteboardFolderId !== 'string' || !state.whiteboardFolderId.trim()) {
    errors.push('whiteboardFolderId must be a non-empty string');
  }
  if (typeof state.updatedAt !== 'string' || !state.updatedAt.trim()) {
    errors.push('updatedAt must be an ISO timestamp string');
  }
  if (!state.seats || typeof state.seats !== 'object' || Array.isArray(state.seats)) {
    errors.push('seats must be an object keyed by seat name');
  } else {
    for (const seat of VALID_SEATS) {
      const hasOwn = Object.prototype.hasOwnProperty.call(state.seats, seat);
      const entry = state.seats[seat];
      if (!hasOwn) {
        if (LEGACY_SEATS.includes(seat)) {
          errors.push(`Missing seat entry: ${seat}`);
        }
        continue;
      }
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
        errors.push(`Invalid seat entry: ${seat}`);
        continue;
      }
      const normStatus = String(entry.status || '').toUpperCase();
      if (!VALID_SEAT_STATUSES.includes(normStatus)) {
        errors.push(`Invalid status for ${seat}: ${entry.status}`);
      }
      const allowOmittedFiles = normStatus === 'RETIRED';
      if (entry.inboxFile !== undefined && entry.inboxFile !== null) {
        if (!isValidSeatInboxName(seat, entry.inboxFile)) {
          errors.push(`Unexpected inboxFile for ${seat}: ${entry.inboxFile}`);
        }
      } else if (!allowOmittedFiles) {
        errors.push(`Unexpected inboxFile for ${seat}: ${entry.inboxFile}`);
      }
      if (entry.outboxFile !== undefined && entry.outboxFile !== null) {
        if (!isValidSeatOutboxName(seat, entry.outboxFile)) {
          errors.push(`Unexpected outboxFile for ${seat}: ${entry.outboxFile}`);
        }
      } else if (!allowOmittedFiles) {
        errors.push(`Unexpected outboxFile for ${seat}: ${entry.outboxFile}`);
      }
    }
  }
  if (state.history !== undefined && !Array.isArray(state.history)) {
    errors.push('history must be an array when present');
  }
  return { ok: errors.length === 0, errors };
}

export function validateOutboxPayload(outbox, options = {}) {
  const errors = [];
  if (!outbox || typeof outbox !== 'object' || Array.isArray(outbox)) {
    return { ok: false, errors: ['OUTBOX payload must be a JSON object'] };
  }
  if (outbox.schemaVersion !== undefined && outbox.schemaVersion !== WHITEBOARD_SCHEMA_VERSION) {
    errors.push(`Expected schemaVersion=${WHITEBOARD_SCHEMA_VERSION}, got ${outbox.schemaVersion}`);
  }
  const seatValid = VALID_SEATS.includes(outbox.seat);
  if (!seatValid) {
    errors.push(`Invalid seat: ${outbox.seat}`);
  }
  if (typeof outbox.taskId !== 'string' || !outbox.taskId.trim()) {
    errors.push('taskId must be a non-empty string');
  }
  const normStatus = String(outbox.status || '').toUpperCase();
  if (!VALID_OUTBOX_STATUSES.includes(normStatus)) {
    errors.push(`Invalid outbox status: ${outbox.status}`);
  }
  const ts = outbox.completedAt || outbox.updatedAt;
  if (typeof ts !== 'string' || !ts.trim()) {
    errors.push('completedAt or updatedAt must be an ISO timestamp string');
  }
  if (outbox.deliveries !== undefined && !Array.isArray(outbox.deliveries)) {
    errors.push('deliveries must be an array when present');
  }
  const fileName = options?.fileName ?? outbox.outboxFile;
  if (seatValid && fileName !== undefined && fileName !== null) {
    if (!isValidSeatOutboxName(outbox.seat, fileName)) {
      errors.push(`Unexpected outbox filename for ${outbox.seat}: ${fileName}`);
    }
  }
  return { ok: errors.length === 0, errors };
}

export function buildWhiteboardProtocolMarkdown({
  deliveriesFolderId = DEFAULT_DELIVERIES_FOLDER_ID,
  whiteboardFolderId = DEFAULT_WHITEBOARD_FOLDER_ID,
} = {}) {
  return [
    '# DoD Cloud Shared Whiteboard Protocol (v1)',
    '',
    `- **Deliveries Root Folder**: \`DoD_Cloud_Deliveries\` (\`${deliveriesFolderId}\`)`,
    `- **Whiteboard Subfolder**: \`DoD_Cloud_Deliveries/whiteboard\` (\`${whiteboardFolderId}\`)`,
    '',
    '## State Machine (`BOARD_STATE.json`)',
    '- `PREPARING`: Local coordinator is generating `INBOX_<seat>.md` (do not start yet).',
    '- `PENDING`: New task prompt is uploaded in `INBOX_<seat>.md` and ready to be picked up by the matching cloud seat.',
    '- `CLAIMED` / `WORKING`: Cloud seat has started executing `taskId`.',
    '- `DONE`: Cloud seat has uploaded the final mega-ZIP to `DoD_Cloud_Deliveries` AND written `OUTBOX_<seat>.json` (with `seat`, `taskId`, `status`, `zipName`, `zipFileId`, `sha256`, `fileCount`, `summary`, `completedAt`).',
    '- `BLOCKED`: Cloud seat hit a blocker and wrote exact details into `OUTBOX_<seat>.json`.',
    '- `REVIEWED` / `IDLE`: Local coordinator pulled, verified, merged (or rejected with reason), and seat is ready for next `PENDING` task.',
    '',
    '## Rules for Both Sides',
    '1. **Cloud Sessions / Scheduled Dispatch Agent**:',
    '   - Read `BOARD_STATE.json` first.',
    '   - Check every active seat (`session_builder`, `session_qa`, plus legacy `session2`, `session4`, `session5` when non-retired).',
    '   - If a seat is `PENDING` and idle (not actively running in any open session), execute `INBOX_<seat>.md` (or `INBOX_<seat>_<wave>.md`) verbatim and write `OUTBOX_<seat>.json` (or `OUTBOX_<seat>_<wave>.json`) when finished.',
    `   - Upload the final ZIP as raw binary preserving \`.zip\` extension to \`DoD_Cloud_Deliveries\` (\`${deliveriesFolderId}\`) and write \`OUTBOX_<seat>.json\` (or \`OUTBOX_<seat>_<wave>.json\`) in \`${whiteboardFolderId}\` with \`status: "DONE"\`.`,
    '   - NEVER overwrite `BOARD_STATE.json` or `INBOX_*.md` from cloud sessions; NEVER interrupt an active session.',
    '   - Always use **`Gemini Neon`** (NEVER `Hydrogen` or `Helium`) and follow **Skill 23** (7-Pillar Pre-Delivery Visual QA).',
    '2. **Local Coordinator (0-Token Background Watcher)**:',
    '   - Polls `DoD_Cloud_Deliveries` + `whiteboard/` every `>= 120s` (`>= 4s` call spacing, `5s -> 15s -> 30s` backoff on `403 rateLimitExceeded` / `429`) consuming 0 LLM tokens.',
    '   - On any new `.zip`, `OUTBOX_*.json`, or `QA_*.md/.json`, auto-downloads + verifies SHA-256 + `unzip -t` + wakes local coordinator.',
    '',
  ].join('\n');
}

export function buildEmptySeatInboxMarkdown(seat, updatedAt) {
  return [
    `# Whiteboard Inbox: ${seat}`,
    '',
    `- **Status**: idle`,
    `- **Current Task ID**: none`,
    `- **Updated At**: ${updatedAt}`,
    '',
    'No active task is currently assigned to this seat. Check `BOARD_STATE.json` on the next scheduled check.',
    '',
  ].join('\n');
}

export async function runInitPlan({
  runner,
  deliveriesFolderId = DEFAULT_DELIVERIES_FOLDER_ID,
  whiteboardFolderId = DEFAULT_WHITEBOARD_FOLDER_ID,
  outDir = null,
  apply = false,
  force = false,
  offline = false,
  nowIso = new Date().toISOString(),
} = {}) {
  const dryRun = !apply;
  const stageDir = outDir
    ? path.resolve(outDir)
    : fs.mkdtempSync(path.join(os.tmpdir(), 'dod-whiteboard-init-'));
  fs.mkdirSync(stageDir, { recursive: true });

  let deliveriesFiles = [];
  let whiteboardFiles = [];
  let resolvedWhiteboardId = whiteboardFolderId;
  let needsMkdir = false;

  if (!offline) {
    deliveriesFiles = await runner.ls(deliveriesFolderId);
    if (!resolvedWhiteboardId) {
      const existingFolder = deliveriesFiles.find((f) => f.isFolder && f.name === WHITEBOARD_FOLDER_NAME);
      if (existingFolder) {
        resolvedWhiteboardId = existingFolder.id;
      } else {
        needsMkdir = true;
      }
    }
    if (resolvedWhiteboardId) {
      whiteboardFiles = await runner.ls(resolvedWhiteboardId);
    }
  }

  let boardState = createInitialBoardState({
    deliveriesFolderId,
    whiteboardFolderId: resolvedWhiteboardId || '<PENDING_MKDIR>',
    updatedAt: nowIso,
  });

  // Preserve existing BOARD_STATE.json if found on Drive and not --force
  const existingBoard = whiteboardFiles.find((f) => !f.isFolder && f.name === BOARD_STATE_FILENAME);
  if (existingBoard && !force && !offline) {
    const tmpBoard = path.join(stageDir, '_existing_board_state.json');
    await runner.download(existingBoard.id, tmpBoard);
    const parsed = JSON.parse(fs.readFileSync(tmpBoard, 'utf8'));
    const check = validateBoardState(parsed);
    if (check.ok) {
      boardState = normalizeBoardState(parsed, {
        deliveriesFolderId,
        whiteboardFolderId: resolvedWhiteboardId,
        updatedAt: nowIso,
      });
    }
    fs.rmSync(tmpBoard, { force: true });
  }

  // Record known existing Drive IDs into boardState
  for (const seat of VALID_SEATS) {
    const inboxName = boardState.seats[seat].inboxFile || seatInboxName(seat);
    const outboxName = boardState.seats[seat].outboxFile || seatOutboxName(seat);
    const existingInbox = whiteboardFiles.find((f) => !f.isFolder && f.name === inboxName);
    const existingOutbox = whiteboardFiles.find((f) => !f.isFolder && f.name === outboxName);
    if (existingInbox) boardState.seats[seat].inboxFileId = existingInbox.id;
    if (existingOutbox) boardState.seats[seat].outboxFileId = existingOutbox.id;
  }

  const protocolPath = path.join(stageDir, PROTOCOL_FILENAME);
  fs.writeFileSync(
    protocolPath,
    buildWhiteboardProtocolMarkdown({
      deliveriesFolderId,
      whiteboardFolderId: resolvedWhiteboardId || '<PENDING_MKDIR>',
    }),
    'utf8'
  );

  const inboxPaths = {};
  for (const seat of VALID_SEATS) {
    const inboxFile = seatInboxName(seat);
    const localInbox = path.join(stageDir, inboxFile);
    fs.writeFileSync(localInbox, buildEmptySeatInboxMarkdown(seat, nowIso), 'utf8');
    inboxPaths[seat] = localInbox;
  }

  const actions = [];
  if (needsMkdir) {
    if (dryRun) {
      actions.push({
        op: 'mkdir',
        name: WHITEBOARD_FOLDER_NAME,
        parentId: deliveriesFolderId,
        applied: false,
      });
    } else {
      const created = await runner.mkdir(WHITEBOARD_FOLDER_NAME, deliveriesFolderId);
      resolvedWhiteboardId = created?.id || resolvedWhiteboardId;
      boardState.whiteboardFolderId = resolvedWhiteboardId;
      actions.push({
        op: 'mkdir',
        name: WHITEBOARD_FOLDER_NAME,
        parentId: deliveriesFolderId,
        fileId: resolvedWhiteboardId,
        applied: true,
      });
    }
  }

  actions.push(
    await runner.upsertByName(resolvedWhiteboardId, whiteboardFiles, PROTOCOL_FILENAME, protocolPath, {
      mimeType: 'text/markdown',
      dryRun,
    })
  );

  for (const seat of VALID_SEATS) {
    const inboxFile = seatInboxName(seat);
    const alreadyExists = whiteboardFiles.some((f) => !f.isFolder && f.name === inboxFile);
    if (alreadyExists && !force) {
      actions.push({
        op: 'skip_existing',
        name: inboxFile,
        fileId: boardState.seats[seat].inboxFileId,
        parentId: resolvedWhiteboardId,
        applied: false,
      });
      continue;
    }
    const res = await runner.upsertByName(resolvedWhiteboardId, whiteboardFiles, inboxFile, inboxPaths[seat], {
      mimeType: 'text/markdown',
      dryRun,
    });
    if (res.fileId) boardState.seats[seat].inboxFileId = res.fileId;
    actions.push(res);
  }

  const boardStatePath = path.join(stageDir, BOARD_STATE_FILENAME);
  const validation = validateBoardState(boardState);
  if (!validation.ok) {
    throw new Error(`Invalid generated BOARD_STATE.json: ${validation.errors.join('; ')}`);
  }
  fs.writeFileSync(boardStatePath, `${JSON.stringify(boardState, null, 2)}\n`, 'utf8');

  actions.push(
    await runner.upsertByName(resolvedWhiteboardId, whiteboardFiles, BOARD_STATE_FILENAME, boardStatePath, {
      mimeType: 'application/json',
      dryRun,
    })
  );

  const summary = {
    command: 'init-plan',
    dryRun,
    deliveriesFolderId,
    whiteboardFolderId: resolvedWhiteboardId,
    stageDir: outDir ? stageDir : null,
    deliveriesCount: deliveriesFiles.length,
    whiteboardExistingCount: whiteboardFiles.length,
    boardState,
    actions,
  };

  if (!outDir) {
    fs.rmSync(stageDir, { recursive: true, force: true });
  }

  return summary;
}

export async function runPublish({
  runner,
  seat,
  taskId,
  promptPath,
  deliveriesFolderId = DEFAULT_DELIVERIES_FOLDER_ID,
  whiteboardFolderId = DEFAULT_WHITEBOARD_FOLDER_ID,
  expectedZipName = null,
  wave = null,
  inboxFile = null,
  outboxFile = null,
  notes = '',
  apply = false,
  offline = false,
  nowIso = new Date().toISOString(),
} = {}) {
  if (!VALID_SEATS.includes(seat)) {
    throw new Error(`Invalid --seat "${seat}". Expected one of: ${VALID_SEATS.join(', ')}`);
  }
  if (!taskId || !String(taskId).trim()) {
    throw new Error('Missing required --task-id <id>');
  }
  if (!promptPath || !fs.existsSync(promptPath)) {
    throw new Error(`Prompt file not found: ${promptPath}`);
  }
  const resolvedInboxName = inboxFile ? String(inboxFile).trim() : seatInboxName(seat, wave);
  if (!isValidSeatInboxName(seat, resolvedInboxName)) {
    throw new Error(`Invalid inboxFile "${resolvedInboxName}" for seat "${seat}"`);
  }
  const explicitOutboxName = outboxFile
    ? String(outboxFile).trim()
    : (wave ? seatOutboxName(seat, wave) : null);
  if (explicitOutboxName && !isValidSeatOutboxName(seat, explicitOutboxName)) {
    throw new Error(`Invalid outboxFile "${explicitOutboxName}" for seat "${seat}"`);
  }

  const dryRun = !apply;
  const resolvedPrompt = path.resolve(promptPath);
  const promptText = fs.readFileSync(resolvedPrompt, 'utf8');
  if (!promptText.trim()) {
    throw new Error(`Prompt file is empty: ${resolvedPrompt}`);
  }
  const promptBytes = Buffer.byteLength(promptText, 'utf8');
  const promptSha256 = sha256Buffer(Buffer.from(promptText, 'utf8'));

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dod-whiteboard-pub-'));
  try {
    let whiteboardFiles = [];
    if (!offline) {
      whiteboardFiles = await runner.ls(whiteboardFolderId);
    }

    let boardState = createInitialBoardState({
      deliveriesFolderId,
      whiteboardFolderId,
      updatedAt: nowIso,
    });

    const existingBoard = whiteboardFiles.find((f) => !f.isFolder && f.name === BOARD_STATE_FILENAME);
    if (existingBoard && !offline) {
      const dlPath = path.join(tempDir, '_current_board_state.json');
      await runner.download(existingBoard.id, dlPath);
      const parsed = JSON.parse(fs.readFileSync(dlPath, 'utf8'));
      const check = validateBoardState(parsed);
      if (!check.ok) {
        throw new Error(`Existing Drive BOARD_STATE.json failed validation: ${check.errors.join('; ')}`);
      }
      boardState = normalizeBoardState(parsed);
    }

    const inboxName = resolvedInboxName;
    const localInboxCopy = path.join(tempDir, inboxName);
    fs.writeFileSync(localInboxCopy, promptText, 'utf8');

    // Step 1: Upsert INBOX_<seat>[_<wave>].md FIRST so cloud sessions never see a new taskId before the inbox is written.
    const inboxAction = await runner.upsertByName(
      whiteboardFolderId,
      whiteboardFiles,
      inboxName,
      localInboxCopy,
      { mimeType: 'text/markdown', dryRun }
    );

    // Step 2: Update BOARD_STATE.json atomically via upsertByName (preserving Drive file ID).
    const prevSeat = boardState.seats[seat] || createDefaultSeatEntry(seat);
    boardState.updatedAt = nowIso;
    boardState.updatedBy = 'local_antigravity_coordinator';
    boardState.deliveriesFolderId = deliveriesFolderId;
    boardState.whiteboardFolderId = whiteboardFolderId;
    boardState.seats[seat] = {
      ...prevSeat,
      label: prevSeat.label || DEFAULT_SEAT_LABELS[seat] || seat,
      taskId: String(taskId).trim(),
      status: 'PENDING',
      inboxFile: inboxName,
      outboxFile: explicitOutboxName || prevSeat.outboxFile || seatOutboxName(seat),
      inboxFileId: inboxAction.fileId || prevSeat.inboxFileId || null,
      inboxSha256: promptSha256,
      lastPublishedAt: nowIso,
      ...(expectedZipName ? { expectedZipName } : {}),
      notes: notes ? String(notes) : (prevSeat.notes || ''),
    };
    if (Array.isArray(boardState.history)) {
      boardState.history = [
        ...boardState.history,
        {
          at: nowIso,
          action: 'publish',
          seat,
          taskId: String(taskId).trim(),
          inboxFile: inboxName,
          inboxSha256: promptSha256,
          bytes: promptBytes,
        },
      ].slice(-100);
    }

    const validation = validateBoardState(boardState);
    if (!validation.ok) {
      throw new Error(`Updated BOARD_STATE.json failed validation: ${validation.errors.join('; ')}`);
    }

    const localBoardPath = path.join(tempDir, BOARD_STATE_FILENAME);
    fs.writeFileSync(localBoardPath, `${JSON.stringify(boardState, null, 2)}\n`, 'utf8');

    const boardAction = await runner.upsertByName(
      whiteboardFolderId,
      whiteboardFiles,
      BOARD_STATE_FILENAME,
      localBoardPath,
      { mimeType: 'application/json', dryRun }
    );

    return {
      command: 'publish',
      dryRun,
      seat,
      taskId: String(taskId).trim(),
      promptPath: resolvedPrompt,
      promptBytes,
      promptSha256,
      deliveriesFolderId,
      whiteboardFolderId,
      actions: [inboxAction, boardAction],
      boardState,
    };
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

export async function runStatus({
  runner,
  deliveriesFolderId = DEFAULT_DELIVERIES_FOLDER_ID,
  whiteboardFolderId = DEFAULT_WHITEBOARD_FOLDER_ID,
} = {}) {
  const deliveriesFiles = await runner.ls(deliveriesFolderId);
  let resolvedWhiteboardId = whiteboardFolderId;
  if (!resolvedWhiteboardId) {
    const wb = deliveriesFiles.find((f) => f.isFolder && f.name === WHITEBOARD_FOLDER_NAME);
    resolvedWhiteboardId = wb?.id || null;
  }
  const whiteboardFiles = resolvedWhiteboardId ? await runner.ls(resolvedWhiteboardId) : [];

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dod-whiteboard-status-'));
  let boardState = null;
  let boardValidation = null;
  const outboxes = {};

  try {
    const boardFile = whiteboardFiles.find((f) => !f.isFolder && f.name === BOARD_STATE_FILENAME);
    if (boardFile) {
      const dl = path.join(tempDir, BOARD_STATE_FILENAME);
      await runner.download(boardFile.id, dl);
      boardState = JSON.parse(fs.readFileSync(dl, 'utf8'));
      boardValidation = validateBoardState(boardState);
    }

    for (const file of whiteboardFiles) {
      if (!file.isFolder && /^OUTBOX_[a-z0-9_-]+\.json$/i.test(file.name)) {
        const dl = path.join(tempDir, file.name);
        await runner.download(file.id, dl);
        try {
          const parsed = JSON.parse(fs.readFileSync(dl, 'utf8'));
          outboxes[file.name] = {
            fileId: file.id,
            modifiedTime: file.modifiedTime,
            validation: validateOutboxPayload(parsed, { fileName: file.name }),
            payload: parsed,
          };
        } catch (err) {
          outboxes[file.name] = {
            fileId: file.id,
            modifiedTime: file.modifiedTime,
            validation: { ok: false, errors: [err.message] },
            payload: null,
          };
        }
      }
    }
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }

  return {
    command: 'status',
    checkedAt: new Date().toISOString(),
    deliveriesFolderId,
    whiteboardFolderId: resolvedWhiteboardId,
    deliveries: deliveriesFiles.filter((f) => !f.isFolder),
    whiteboardFiles,
    boardState,
    boardValidation,
    outboxes,
  };
}

export function parseCliArgs(argv) {
  const positionals = [];
  const flags = {
    folder: DEFAULT_DELIVERIES_FOLDER_ID,
    whiteboardFolder: DEFAULT_WHITEBOARD_FOLDER_ID,
    seat: null,
    taskId: null,
    prompt: null,
    outDir: null,
    expectedZip: null,
    wave: null,
    inboxFile: null,
    outboxFile: null,
    notes: '',
    apply: false,
    force: false,
    offline: false,
    json: false,
    spacingMs: DEFAULT_MIN_SPACING_MS,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const tok = argv[i];
    if (tok === '--help' || tok === '-h') flags.help = true;
    else if (tok === '--apply') flags.apply = true;
    else if (tok === '--dry-run') flags.apply = false;
    else if (tok === '--force') flags.force = true;
    else if (tok === '--offline') flags.offline = true;
    else if (tok === '--json') flags.json = true;
    else if (tok === '--folder') flags.folder = argv[++i] || DEFAULT_DELIVERIES_FOLDER_ID;
    else if (tok === '--whiteboard-folder') flags.whiteboardFolder = argv[++i] || DEFAULT_WHITEBOARD_FOLDER_ID;
    else if (tok === '--seat') flags.seat = argv[++i] || null;
    else if (tok === '--task-id') flags.taskId = argv[++i] || null;
    else if (tok === '--prompt') flags.prompt = argv[++i] || null;
    else if (tok === '--out-dir') flags.outDir = argv[++i] || null;
    else if (tok === '--expected-zip') flags.expectedZip = argv[++i] || null;
    else if (tok === '--wave') flags.wave = argv[++i] || null;
    else if (tok === '--inbox-file') flags.inboxFile = argv[++i] || null;
    else if (tok === '--outbox-file') flags.outboxFile = argv[++i] || null;
    else if (tok === '--notes') flags.notes = argv[++i] || '';
    else if (tok === '--spacing-ms') flags.spacingMs = Number(argv[++i] || DEFAULT_MIN_SPACING_MS);
    else if (tok.startsWith('--')) throw new Error(`Unknown CLI flag: ${tok}`);
    else positionals.push(tok);
  }

  return { command: positionals[0] || null, flags };
}

function printUsage() {
  console.log([
    'Google Drive Shared Whiteboard CLI (dry-run by default; zero external deps)',
    '',
    'Commands:',
    `  init-plan  [--folder ${DEFAULT_DELIVERIES_FOLDER_ID}] [--whiteboard-folder ${DEFAULT_WHITEBOARD_FOLDER_ID}] [--out-dir <dir>] [--apply] [--force] [--offline] [--json]`,
    `  publish    --seat <${VALID_SEATS.join('|')}> --task-id <id> --prompt <file> [--wave <wave>] [--inbox-file <name>] [--outbox-file <name>] [--notes <text>] [--apply] [--offline] [--json]`,
    `  status     [--folder ${DEFAULT_DELIVERIES_FOLDER_ID}] [--whiteboard-folder ${DEFAULT_WHITEBOARD_FOLDER_ID}] [--json]`,
    '',
    'Safety & Quota Defaults:',
    `  - Dry-run unless --apply is explicitly specified (ZERO gdrive mutate calls in dry-run).`,
    `  - >= ${DEFAULT_MIN_SPACING_MS}ms spacing between consecutive gdrive CLI calls.`,
    `  - Exponential backoff retry (5s -> 15s -> 30s, max ${DEFAULT_MAX_ATTEMPTS} tries) on 403 rateLimitExceeded / 429.`,
  ].join('\n'));
}

function printHumanSummary(result) {
  if (result.command === 'status') {
    console.log(`[whiteboard status] deliveriesFolder=${result.deliveriesFolderId} whiteboardFolder=${result.whiteboardFolderId || '(missing)'}`);
    console.log(`Deliveries (${result.deliveries.length} files):`);
    for (const f of result.deliveries) {
      console.log(`  - ${f.name} | id=${f.id} | size=${f.size} | modified=${f.modifiedTime}`);
    }
    console.log(`Whiteboard (${result.whiteboardFiles.length} items):`);
    for (const f of result.whiteboardFiles) {
      console.log(`  - ${f.name} | id=${f.id} | size=${f.size} | modified=${f.modifiedTime}`);
    }
    if (result.boardState) {
      console.log(`BOARD_STATE.json (valid=${result.boardValidation?.ok}, updatedAt=${result.boardState.updatedAt}):`);
      for (const seat of VALID_SEATS) {
        const s = result.boardState.seats?.[seat];
        if (!s) continue;
        const mergedTag = s.retiredMergedInto ? ` mergedInto=${s.retiredMergedInto}` : '';
        console.log(`  - ${seat}: status=${s.status} task=${s.taskId || '-'} lastZip=${s.lastDeliveredZip || '-'}${mergedTag}`);
      }
    } else {
      console.log('BOARD_STATE.json: not initialized yet');
    }
    const outKeys = Object.keys(result.outboxes);
    if (outKeys.length > 0) {
      console.log(`Outboxes (${outKeys.length}):`);
      for (const key of outKeys) {
        const ob = result.outboxes[key];
        console.log(`  - ${key}: valid=${ob.validation.ok} status=${ob.payload?.status || '?'} task=${ob.payload?.taskId || '?'}`);
      }
    }
    return;
  }

  const mode = result.dryRun ? 'DRY-RUN' : 'APPLIED';
  console.log(`[whiteboard ${result.command}] mode=${mode} whiteboardFolder=${result.whiteboardFolderId}`);
  if (result.seat) {
    console.log(`  seat=${result.seat} taskId=${result.taskId} bytes=${result.promptBytes} sha256=${result.promptSha256}`);
  }
  for (const act of result.actions || []) {
    console.log(`  - ${act.op} ${act.name} (fileId=${act.fileId || 'new'}, applied=${act.applied})`);
  }
}

async function main() {
  const { command, flags } = parseCliArgs(process.argv.slice(2));
  if (flags.help || !command) {
    printUsage();
    return;
  }

  const runner = createGdriveRunner({
    minSpacingMs: flags.spacingMs,
    onRetry: ({ attempt, maxAttempts, delayMs, error }) => {
      console.error(`[whiteboard-cli] rate-limited (attempt ${attempt}/${maxAttempts}), retrying in ${delayMs}ms: ${error}`);
    },
  });

  let result;
  if (command === 'init-plan') {
    result = await runInitPlan({
      runner,
      deliveriesFolderId: flags.folder,
      whiteboardFolderId: flags.whiteboardFolder,
      outDir: flags.outDir,
      apply: flags.apply,
      force: flags.force,
      offline: flags.offline,
    });
  } else if (command === 'publish') {
    result = await runPublish({
      runner,
      seat: flags.seat,
      taskId: flags.taskId,
      promptPath: flags.prompt,
      deliveriesFolderId: flags.folder,
      whiteboardFolderId: flags.whiteboardFolder,
      expectedZipName: flags.expectedZip,
      wave: flags.wave,
      inboxFile: flags.inboxFile,
      outboxFile: flags.outboxFile,
      notes: flags.notes,
      apply: flags.apply,
      offline: flags.offline,
    });
  } else if (command === 'status') {
    result = await runStatus({
      runner,
      deliveriesFolderId: flags.folder,
      whiteboardFolderId: flags.whiteboardFolder,
    });
  } else {
    throw new Error(`Unknown command "${command}". Expected init-plan | publish | status`);
  }

  if (flags.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    printHumanSummary(result);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main().catch((err) => {
    console.error(`[whiteboard-cli] ERROR: ${err instanceof Error ? err.message : String(err)}`);
    process.exitCode = 1;
  });
}
