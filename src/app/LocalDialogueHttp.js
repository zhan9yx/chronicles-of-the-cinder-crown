/**
 * @file src/app/LocalDialogueHttp.js
 * Strict loopback HTTP transport for optional local NPC dialogue phrasing.
 *
 * Implements the single verified Ollama `/api/generate` (non-streaming,
 * structured JSON) wire protocol behind `LocalNpcLlmAdapter`'s transport
 * callback contract. Other allowlisted providers (`llama.cpp`, `mlx`) fail
 * closed with `provider_parser_unavailable` until a verified parser exists.
 *
 * Planned production consumers:
 * - `WP-23S` (`src/ui/hud/WorldOptionsView.js`, reads supported provider contract)
 * - `WP-23AM` (`src/app/SessionPlayControls.js`, builds and injects transport
 *   into `worldPorts.llm` only after explicit local opt-in, and disposes on revoke)
 */

import { LocalNpcLlmAdapter } from '../ai/npc/LocalNpcLlmAdapter.js';

const SUPPORTED_PROVIDERS = Object.freeze({
  ollama: Object.freeze({
    path: '/api/generate',
  }),
});

const OPTION_KEYS = new Set([
  'fetchImpl',
  'provider',
  'endpoint',
  'model',
  'isEnabled',
  'isSessionActive',
  'signal',
]);

const CALL_KEYS = new Set([
  'provider',
  'endpoint',
  'body',
  'signal',
  'redirect',
  'onFirstToken',
]);

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const INTENTS = Object.freeze([
  'CHAT',
  'RUMOR',
  'TRADE',
  'GIFT',
  'RECRUIT',
  'THREATEN',
  'UNKNOWN',
]);

const RESPONSE_JSON_SCHEMA = Object.freeze({
  type: 'object',
  properties: Object.freeze({
    lineZh: Object.freeze({ type: 'string' }),
    intent: Object.freeze({ type: 'string', enum: INTENTS }),
  }),
  required: Object.freeze(['lineZh', 'intent']),
  additionalProperties: false,
});

const ALLOWED_ENVELOPE_KEYS = new Set([
  'model',
  'created_at',
  'response',
  'thinking',
  'done',
  'done_reason',
  'context',
  'total_duration',
  'load_duration',
  'prompt_eval_count',
  'prompt_eval_duration',
  'eval_count',
  'eval_duration',
]);

const FORBIDDEN_ENVELOPE_KEYS = new Set([
  'error',
  'tool_calls',
  'tools',
  'function_call',
  'tool_name',
  'remote_host',
  'remote_model',
  'redirect',
  'location',
]);

const NUMERIC_TELEMETRY_KEYS = new Set([
  'total_duration',
  'load_duration',
  'prompt_eval_count',
  'prompt_eval_duration',
  'eval_count',
  'eval_duration',
]);

const MAX_ENDPOINT_CHARS = 256;
const MAX_MODEL_CHARS = 128;
const MAX_PROVIDER_CHARS = 64;
const MAX_INPUT_BODY_CHARS = 550;
const MAX_RAW_REPLY_CHARS = 1024;
const MAX_ENVELOPE_BYTES = 16 * 1024;
const MAX_BODY_KEYS = 64;
const MAX_BODY_DEPTH = 8;
const MAX_LIST_LEN = 512;
const MAX_NUM_PREDICT = 128;

// Exact lowercase loopback literals matching LocalNpcLlmAdapter.isLoopbackEndpoint,
// plus explicit port (no leading zeroes) and strict provider path (no query/hash/userinfo).
const RAW_LOOPBACK_URL_RE = /^(https?):\/\/(127\.0\.0\.1|localhost|\[::1\]):([1-9]\d{0,4})(\/[a-zA-Z0-9/_-]*)?$/u;
const MODEL_NAME_RE = /^[A-Za-z0-9][A-Za-z0-9._:/-]{0,127}$/u;
const STYLE_TAG_RE = /^[a-z_]{1,40}$/u;
const DIGITS_RE = /^\d+$/u;
const PLACEHOLDER_ACTOR_ID = '_local';

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

function makeConfigError(reason, detail, extra) {
  const message = detail
    ? `[LocalDialogueHttp] ${reason}: ${detail}`
    : `[LocalDialogueHttp] ${reason}`;
  const err = new TypeError(message);
  err.code = reason;
  err.reason = reason;
  if (extra?.provider !== undefined) err.provider = extra.provider;
  return err;
}

function makeRuntimeError(reason, detail, extra) {
  const message = detail
    ? `[LocalDialogueHttp] ${reason}: ${detail}`
    : `[LocalDialogueHttp] ${reason}`;
  const err = new Error(message);
  if (reason === 'aborted') err.name = 'AbortError';
  err.code = reason;
  err.reason = reason;
  if (extra?.status !== undefined) err.status = extra.status;
  if (extra?.cause !== undefined) err.cause = extra.cause;
  return err;
}

function readPlain(value, maxKeys = MAX_LIST_LEN, allowedKeys = null) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null;
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return null;
  const keys = Reflect.ownKeys(value);
  if (keys.length > maxKeys) return null;
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string' || DANGEROUS_KEYS.has(key)) return null;
    if (allowedKeys !== null && !allowedKeys.has(key)) return null;
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
    out[key] = desc.value;
  }
  return out;
}

function isDenseStringArray(value, maxLen = MAX_LIST_LEN) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false;
  if (value.length > maxLen) return false;
  if (Reflect.ownKeys(value).length !== value.length + 1) return false;
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
    if (typeof desc.value !== 'string') return false;
  }
  return true;
}

function isAbortSignal(value) {
  return Boolean(
    value
    && typeof value === 'object'
    && typeof value.aborted === 'boolean'
    && typeof value.addEventListener === 'function'
    && typeof value.removeEventListener === 'function'
  );
}

// Measures JSON.stringify UTF-16 length without invoking getters or toJSON methods,
// rejecting cycles, sparse arrays, dangerous keys, non-plain objects and oversize inputs.
function measurePlainJsonLength(root, limit) {
  let total = 0;
  const seen = new Set();

  function add(delta) {
    total += delta;
    return total <= limit;
  }

  function addString(str) {
    if (total + str.length + 2 > limit) return false;
    return add(JSON.stringify(str).length);
  }

  function walk(value, depth) {
    if (depth > MAX_BODY_DEPTH) return { ok: false, reason: 'invalid_body' };
    if (value === null) return add(4) ? { ok: true } : { ok: false, reason: 'body_too_large' };
    const kind = typeof value;
    if (kind === 'string') return addString(value) ? { ok: true } : { ok: false, reason: 'body_too_large' };
    if (kind === 'boolean') return add(value ? 4 : 5) ? { ok: true } : { ok: false, reason: 'body_too_large' };
    if (kind === 'number') {
      if (!Number.isFinite(value)) return { ok: false, reason: 'invalid_body' };
      return add(String(value).length) ? { ok: true } : { ok: false, reason: 'body_too_large' };
    }
    if (kind !== 'object') return { ok: false, reason: 'invalid_body' };
    if (seen.has(value)) return { ok: false, reason: 'invalid_body' };
    seen.add(value);
    try {
      if (Array.isArray(value)) {
        if (Object.getPrototypeOf(value) !== Array.prototype || value.length > MAX_LIST_LEN) {
          return { ok: false, reason: 'invalid_body' };
        }
        if (Reflect.ownKeys(value).length !== value.length + 1) {
          return { ok: false, reason: 'invalid_body' };
        }
        if (!add(2)) return { ok: false, reason: 'body_too_large' };
        for (let i = 0; i < value.length; i += 1) {
          const desc = Object.getOwnPropertyDescriptor(value, i);
          if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
            return { ok: false, reason: 'invalid_body' };
          }
          if (i > 0 && !add(1)) return { ok: false, reason: 'body_too_large' };
          const item = desc.value === undefined ? null : desc.value;
          const res = walk(item, depth + 1);
          if (!res.ok) return res;
        }
        return { ok: true };
      }
      const plain = readPlain(value, MAX_BODY_KEYS);
      if (!plain) return { ok: false, reason: 'invalid_body' };
      if (!add(2)) return { ok: false, reason: 'body_too_large' };
      const keys = Object.keys(plain);
      let written = 0;
      for (let i = 0; i < keys.length; i += 1) {
        const key = keys[i];
        const entry = plain[key];
        if (entry === undefined) continue;
        if (written > 0 && !add(1)) return { ok: false, reason: 'body_too_large' };
        if (!addString(key) || !add(1)) return { ok: false, reason: 'body_too_large' };
        const res = walk(entry, depth + 1);
        if (!res.ok) return res;
        written += 1;
      }
      return { ok: true };
    } finally {
      seen.delete(value);
    }
  }

  const result = walk(root, 0);
  if (!result.ok) return result;
  return { ok: true, length: total };
}

function validateProvider(rawProvider) {
  if (typeof rawProvider !== 'string' || rawProvider.length === 0 || rawProvider.length > MAX_PROVIDER_CHARS) {
    return { ok: false, reason: 'unsupported_provider', detail: 'provider must be a non-empty string' };
  }
  const normalized = rawProvider.toLowerCase();
  if (hasOwn(SUPPORTED_PROVIDERS, normalized)) {
    return { ok: true, provider: normalized, spec: SUPPORTED_PROVIDERS[normalized] };
  }
  if (LocalNpcLlmAdapter.isAllowedProvider(rawProvider)) {
    return {
      ok: false,
      reason: 'provider_parser_unavailable',
      detail: `provider "${normalized}" has no verified response parser; only "ollama" is supported`,
      provider: normalized,
    };
  }
  return { ok: false, reason: 'unsupported_provider', detail: 'provider is not supported' };
}

function validateEndpoint(rawEndpoint, expectedPath) {
  if (typeof rawEndpoint !== 'string' || rawEndpoint.length === 0 || rawEndpoint.length > MAX_ENDPOINT_CHARS) {
    return { ok: false, reason: 'invalid_endpoint', detail: 'endpoint must be a non-empty string' };
  }
  if (!LocalNpcLlmAdapter.isLoopbackEndpoint(rawEndpoint)) {
    return { ok: false, reason: 'invalid_endpoint', detail: 'endpoint must be an explicit loopback URL with port' };
  }
  const match = RAW_LOOPBACK_URL_RE.exec(rawEndpoint);
  if (!match) {
    return { ok: false, reason: 'invalid_endpoint', detail: 'endpoint must use a literal loopback host, explicit port and clean path' };
  }
  const [, rawScheme, rawHost, rawPort, rawPath = ''] = match;
  if (rawPath !== expectedPath) {
    return { ok: false, reason: 'disallowed_path', detail: `endpoint path must be "${expectedPath}"` };
  }
  const port = Number(rawPort);
  if (!Number.isSafeInteger(port) || port < 1 || port > 65535) {
    return { ok: false, reason: 'invalid_endpoint', detail: 'endpoint port is out of range' };
  }
  let parsed;
  try {
    parsed = new URL(rawEndpoint);
  } catch {
    return { ok: false, reason: 'invalid_endpoint', detail: 'endpoint failed URL parsing' };
  }
  const expectedProtocol = `${rawScheme}:`;
  const defaultPort = expectedProtocol === 'http:' ? '80' : '443';
  const effectivePort = parsed.port === '' ? defaultPort : parsed.port;
  const isDefaultPort = rawPort === defaultPort;
  const expectedOrigin = `${rawScheme}://${rawHost}${isDefaultPort ? '' : `:${rawPort}`}`;
  const expectedHref = `${expectedOrigin}${expectedPath}`;
  if (
    parsed.protocol !== expectedProtocol
    || parsed.username !== ''
    || parsed.password !== ''
    || parsed.hostname !== rawHost
    || effectivePort !== rawPort
    || parsed.pathname !== rawPath
    || parsed.pathname !== expectedPath
    || parsed.search !== ''
    || parsed.hash !== ''
    || parsed.origin !== expectedOrigin
    || parsed.href !== expectedHref
    || rawEndpoint !== `${rawScheme}://${rawHost}:${rawPort}${expectedPath}`
  ) {
    return { ok: false, reason: 'invalid_endpoint', detail: 'parsed URL diverges from raw loopback literal' };
  }
  return { ok: true, raw: rawEndpoint, href: expectedHref };
}

function validateModel(rawModel) {
  if (typeof rawModel !== 'string' || rawModel.length === 0 || rawModel.length > MAX_MODEL_CHARS) {
    return { ok: false, reason: 'invalid_model', detail: 'model must be a non-empty string' };
  }
  if (
    !MODEL_NAME_RE.test(rawModel)
    || rawModel.includes('..')
    || rawModel.includes('//')
    || rawModel.endsWith('/')
    || rawModel.endsWith(':')
  ) {
    return { ok: false, reason: 'invalid_model', detail: 'model contains disallowed characters or syntax' };
  }
  return { ok: true, model: rawModel };
}

function sanitizeRequestBody(rawBody) {
  const plain = readPlain(rawBody, MAX_BODY_KEYS);
  if (!plain) return { ok: false, reason: 'invalid_body' };
  const measured = measurePlainJsonLength(plain, MAX_INPUT_BODY_CHARS);
  if (!measured.ok) return measured;
  if (hasOwn(plain, 'actorId') && plain.actorId !== undefined
      && (typeof plain.actorId !== 'string' || !plain.actorId.trim())) {
    return { ok: false, reason: 'invalid_body' };
  }
  if (hasOwn(plain, 'styleTag') && plain.styleTag !== undefined && typeof plain.styleTag !== 'string') {
    return { ok: false, reason: 'invalid_body' };
  }
  if (hasOwn(plain, 'allowedFacts') && plain.allowedFacts !== undefined
      && !isDenseStringArray(plain.allowedFacts, MAX_LIST_LEN)) {
    return { ok: false, reason: 'invalid_body' };
  }
  if (hasOwn(plain, 'recentMemories') && plain.recentMemories !== undefined
      && !isDenseStringArray(plain.recentMemories, MAX_LIST_LEN)) {
    return { ok: false, reason: 'invalid_body' };
  }
  const built = LocalNpcLlmAdapter.buildRequestBody({
    actorId: PLACEHOLDER_ACTOR_ID,
    styleTag: hasOwn(plain, 'styleTag') ? plain.styleTag : 'plain',
    allowedFacts: hasOwn(plain, 'allowedFacts') && plain.allowedFacts !== undefined ? plain.allowedFacts : [],
    recentMemories: hasOwn(plain, 'recentMemories') && plain.recentMemories !== undefined ? plain.recentMemories : [],
    fallbackZh: plain.fallbackZh,
  });
  if (!built) return { ok: false, reason: 'invalid_body' };
  const styleTag = STYLE_TAG_RE.test(built.styleTag) ? built.styleTag : 'plain';
  // Drop actorId, playerText and all other fields; send only style and grounded clauses.
  return {
    ok: true,
    wireInput: Object.freeze({
      styleTag,
      fallbackZh: built.fallbackZh,
      allowedFacts: Object.freeze(built.allowedFacts.slice()),
      recentMemories: Object.freeze(built.recentMemories.slice()),
    }),
  };
}

function buildOllamaWirePayload(model, wireInput) {
  const inputJson = JSON.stringify({
    styleTag: wireInput.styleTag,
    fallbackZh: wireInput.fallbackZh,
    allowedFacts: wireInput.allowedFacts,
    recentMemories: wireInput.recentMemories,
  });
  const prompt = [
    '你是城镇居民，只能从输入数据的句库中选择一条中文句子作为下一句台词。',
    '只能在句首加以下前缀之一或不加前缀：嗯，、唉，、你听，。',
    '不得编造事实，不得改写原句，不得包含数字，不得超过四十二个字。',
    '只输出包含 lineZh 和 intent 的 JSON 对象，不得包含其他字段。',
    'intent 必须为 CHAT、RUMOR、TRADE、GIFT、RECRUIT、THREATEN、UNKNOWN 之一。',
    `输入数据：${inputJson}`,
  ].join('\n');
  return JSON.stringify({
    model,
    prompt,
    stream: false,
    format: RESPONSE_JSON_SCHEMA,
    options: {
      num_predict: MAX_NUM_PREDICT,
    },
  });
}

function isJsonWhitespace(code) {
  return code === 0x20 || code === 0x09 || code === 0x0a || code === 0x0d;
}

function skipWs(text, index) {
  let i = index;
  while (i < text.length && isJsonWhitespace(text.charCodeAt(i))) i += 1;
  return i;
}

function scanJsonString(text, start, maxDecodedUnits = Infinity, collect = false) {
  if (start >= text.length || text.charCodeAt(start) !== 0x22) {
    return { complete: false, invalid: true, hasNonWs: false, firstNonWs: '', end: start, value: '', tooLong: false };
  }
  let i = start + 1;
  let decodedUnits = 0;
  let hasNonWs = false;
  let firstNonWs = '';
  let value = '';
  while (i < text.length) {
    const ch = text.charCodeAt(i);
    if (ch === 0x22) {
      return { complete: true, invalid: false, hasNonWs, firstNonWs, end: i + 1, value, tooLong: false };
    }
    if (ch < 0x20) {
      return { complete: false, invalid: true, hasNonWs: false, firstNonWs: '', end: i, value: '', tooLong: false };
    }
    let decoded;
    if (ch === 0x5c) {
      if (i + 1 >= text.length) {
        return { complete: false, invalid: false, hasNonWs, firstNonWs, end: i, value, tooLong: false };
      }
      const esc = text[i + 1];
      if (esc === '"' || esc === '\\' || esc === '/') {
        decoded = esc;
        i += 2;
      } else if (esc === 'b') {
        decoded = '\b';
        i += 2;
      } else if (esc === 'f') {
        decoded = '\f';
        i += 2;
      } else if (esc === 'n') {
        decoded = '\n';
        i += 2;
      } else if (esc === 'r') {
        decoded = '\r';
        i += 2;
      } else if (esc === 't') {
        decoded = '\t';
        i += 2;
      } else if (esc === 'u') {
        if (i + 6 > text.length) {
          return { complete: false, invalid: false, hasNonWs, firstNonWs, end: i, value, tooLong: false };
        }
        const hex = text.slice(i + 2, i + 6);
        if (!/^[0-9a-fA-F]{4}$/u.test(hex)) {
          return { complete: false, invalid: true, hasNonWs: false, firstNonWs: '', end: i, value: '', tooLong: false };
        }
        decoded = String.fromCharCode(parseInt(hex, 16));
        i += 6;
      } else {
        return { complete: false, invalid: true, hasNonWs: false, firstNonWs: '', end: i, value: '', tooLong: false };
      }
    } else {
      decoded = text[i];
      i += 1;
    }
    decodedUnits += 1;
    if (decodedUnits > maxDecodedUnits) {
      return { complete: false, invalid: false, hasNonWs, firstNonWs, end: i, value: '', tooLong: true };
    }
    if (!hasNonWs && !isJsonWhitespace(decoded.charCodeAt(0))) {
      hasNonWs = true;
      firstNonWs = decoded;
    }
    if (collect) value += decoded;
  }
  return { complete: false, invalid: false, hasNonWs, firstNonWs, end: i, value, tooLong: false };
}

function skipJsonValue(text, start) {
  let i = skipWs(text, start);
  if (i >= text.length) return { complete: false, invalid: false, end: i };
  const first = text[i];
  if (first === '"') {
    const str = scanJsonString(text, i);
    return { complete: str.complete, invalid: str.invalid, end: str.end };
  }
  if (first === '{' || first === '[') {
    let depth = 0;
    while (i < text.length) {
      const ch = text[i];
      if (ch === '"') {
        const str = scanJsonString(text, i);
        if (str.invalid) return { complete: false, invalid: true, end: i };
        if (!str.complete) return { complete: false, invalid: false, end: text.length };
        i = str.end;
        continue;
      }
      if (ch === '{' || ch === '[') depth += 1;
      else if (ch === '}' || ch === ']') {
        depth -= 1;
        if (depth === 0) return { complete: true, invalid: false, end: i + 1 };
      }
      i += 1;
    }
    return { complete: false, invalid: false, end: text.length };
  }
  while (i < text.length) {
    const code = text.charCodeAt(i);
    if (isJsonWhitespace(code) || code === 0x2c || code === 0x7d || code === 0x5d) {
      return { complete: true, invalid: false, end: i };
    }
    i += 1;
  }
  return { complete: false, invalid: false, end: text.length };
}

// Inspects a partial top-level Ollama JSON envelope to detect the first valid
// non-whitespace start ('{') of the top-level `response` string before EOF.
function inspectPartialOllamaEnvelope(text, expectedModel) {
  let i = skipWs(text, 0);
  if (i >= text.length) return { complete: false, hasContent: false, failed: false };
  if (text[i] !== '{') return { complete: false, hasContent: false, failed: true };
  i += 1;
  let hasContent = false;
  while (i < text.length) {
    i = skipWs(text, i);
    if (i >= text.length) return { complete: false, hasContent, failed: false };
    if (text[i] === '}') return { complete: true, hasContent, failed: false };
    const key = scanJsonString(text, i, 64, true);
    if (key.invalid || key.tooLong) return { complete: false, hasContent: false, failed: true };
    if (!key.complete) return { complete: false, hasContent, failed: false };
    i = skipWs(text, key.end);
    if (i >= text.length) return { complete: false, hasContent, failed: false };
    if (text[i] !== ':') return { complete: false, hasContent: false, failed: true };
    i = skipWs(text, i + 1);
    if (i >= text.length) return { complete: false, hasContent, failed: false };

    if (FORBIDDEN_ENVELOPE_KEYS.has(key.value) || !ALLOWED_ENVELOPE_KEYS.has(key.value)) {
      return { complete: false, hasContent: false, failed: true };
    }
    if (key.value === 'model') {
      const val = scanJsonString(text, i, MAX_MODEL_CHARS, true);
      if (val.invalid || val.tooLong) return { complete: false, hasContent: false, failed: true };
      if (!val.complete) return { complete: false, hasContent, failed: false };
      if (val.value !== expectedModel) return { complete: false, hasContent: false, failed: true };
      i = val.end;
    } else if (key.value === 'response') {
      const val = scanJsonString(text, i, MAX_RAW_REPLY_CHARS, false);
      if (val.invalid || val.tooLong) return { complete: false, hasContent: false, failed: true };
      if (val.hasNonWs && val.firstNonWs !== '{') {
        return { complete: false, hasContent: false, failed: true };
      }
      if (val.hasNonWs && val.firstNonWs === '{') hasContent = true;
      if (!val.complete) return { complete: false, hasContent, failed: false };
      i = val.end;
    } else if (key.value === 'done') {
      const skipped = skipJsonValue(text, i);
      if (!skipped.complete) {
        const prefix = text.slice(i);
        if (!'true'.startsWith(prefix)) return { complete: false, hasContent: false, failed: true };
        return { complete: false, hasContent, failed: false };
      }
      if (text.slice(i, skipped.end) !== 'true') {
        return { complete: false, hasContent: false, failed: true };
      }
      i = skipped.end;
    } else if (key.value === 'done_reason') {
      const val = scanJsonString(text, i, 32, true);
      if (val.invalid || val.tooLong) return { complete: false, hasContent: false, failed: true };
      if (!val.complete) return { complete: false, hasContent, failed: false };
      if (val.value !== 'stop') return { complete: false, hasContent: false, failed: true };
      i = val.end;
    } else {
      const skipped = skipJsonValue(text, i);
      if (skipped.invalid) return { complete: false, hasContent: false, failed: true };
      if (!skipped.complete) return { complete: false, hasContent, failed: false };
      i = skipped.end;
    }

    i = skipWs(text, i);
    if (i >= text.length) return { complete: false, hasContent, failed: false };
    if (text[i] === ',') {
      i += 1;
      continue;
    }
    if (text[i] === '}') return { complete: true, hasContent, failed: false };
    return { complete: false, hasContent: false, failed: true };
  }
  return { complete: false, hasContent, failed: false };
}

function isValidJsonContentType(rawHeader) {
  if (typeof rawHeader !== 'string' || rawHeader.length === 0) return false;
  const parts = rawHeader.split(';');
  const mediaType = parts[0].trim().toLowerCase();
  if (mediaType !== 'application/json') return false;
  for (let i = 1; i < parts.length; i += 1) {
    const param = parts[i].trim();
    if (!param) continue;
    const eq = param.indexOf('=');
    if (eq <= 0) return false;
    const name = param.slice(0, eq).trim().toLowerCase();
    let val = param.slice(eq + 1).trim();
    if (val.startsWith('"') && val.endsWith('"') && val.length >= 2) {
      val = val.slice(1, -1);
    }
    if (name === 'charset') {
      const lower = val.toLowerCase();
      if (lower !== 'utf-8' && lower !== 'utf8') return false;
    }
  }
  return true;
}

async function cancelBodySafe(body, reason) {
  if (!body || typeof body.cancel !== 'function') return;
  try {
    await body.cancel(reason);
  } catch {
    // Ignore stream cancellation cleanup errors.
  }
}

async function cancelReaderSafe(reader, reason) {
  if (!reader || typeof reader.cancel !== 'function') return;
  try {
    await reader.cancel(reason);
  } catch {
    // Ignore reader cancellation cleanup errors.
  }
}

function parseAndValidateOllamaEnvelope(rawText, expectedModel, wireInput) {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw makeRuntimeError('invalid_envelope_json', 'response envelope is not valid JSON');
  }
  const env = readPlain(parsed, 32);
  if (!env) {
    throw makeRuntimeError('invalid_envelope', 'response envelope must be a plain JSON object');
  }
  if (hasOwn(env, 'error')) {
    throw makeRuntimeError('provider_error', 'provider returned an error envelope');
  }
  const keys = Object.keys(env);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (FORBIDDEN_ENVELOPE_KEYS.has(key) || !ALLOWED_ENVELOPE_KEYS.has(key)) {
      throw makeRuntimeError('disallowed_envelope_field', `disallowed envelope field "${key}"`);
    }
  }
  if (typeof env.model !== 'string' || env.model.length === 0 || env.model.length > MAX_MODEL_CHARS) {
    throw makeRuntimeError('invalid_envelope', 'envelope model is missing or invalid');
  }
  if (env.model !== expectedModel) {
    throw makeRuntimeError('model_mismatch', 'envelope model does not match configured model');
  }
  if (hasOwn(env, 'created_at') && typeof env.created_at !== 'string') {
    throw makeRuntimeError('invalid_envelope', 'envelope created_at must be a string');
  }
  if (hasOwn(env, 'thinking') && typeof env.thinking !== 'string') {
    throw makeRuntimeError('invalid_envelope', 'envelope thinking must be a string');
  }
  if (hasOwn(env, 'context') && !Array.isArray(env.context)) {
    throw makeRuntimeError('invalid_envelope', 'envelope context must be an array');
  }
  for (const numKey of NUMERIC_TELEMETRY_KEYS) {
    if (hasOwn(env, numKey) && (typeof env[numKey] !== 'number' || !Number.isFinite(env[numKey]) || env[numKey] < 0)) {
      throw makeRuntimeError('invalid_envelope', `envelope ${numKey} must be a non-negative finite number`);
    }
  }
  if (!hasOwn(env, 'done') || typeof env.done !== 'boolean') {
    throw makeRuntimeError('invalid_envelope', 'envelope done flag is missing or invalid');
  }
  if (env.done !== true) {
    throw makeRuntimeError('incomplete_response', 'envelope done flag is false');
  }
  if (!hasOwn(env, 'done_reason') || typeof env.done_reason !== 'string') {
    throw makeRuntimeError('incomplete_response', 'envelope done_reason is missing');
  }
  if (env.done_reason === 'length') {
    throw makeRuntimeError('truncated_response', 'model reply was truncated by length');
  }
  if (env.done_reason !== 'stop') {
    throw makeRuntimeError('incomplete_response', 'model did not reach stop terminal state');
  }
  if (typeof env.response !== 'string') {
    throw makeRuntimeError('invalid_envelope', 'envelope response must be a string');
  }
  if (env.response.length > MAX_RAW_REPLY_CHARS) {
    throw makeRuntimeError('reply_too_large', 'model reply exceeds 1024 character limit');
  }
  if (env.response.trim().length === 0) {
    throw makeRuntimeError('empty_reply', 'model reply is empty');
  }

  let inner;
  try {
    inner = JSON.parse(env.response);
  } catch {
    throw makeRuntimeError('invalid_reply_json', 'model reply is not valid JSON');
  }
  const innerPlain = readPlain(inner, 4);
  if (!innerPlain) {
    throw makeRuntimeError('invalid_reply', 'model reply must be a plain JSON object');
  }
  const innerKeys = Object.keys(innerPlain);
  if (innerKeys.length !== 2 || !hasOwn(innerPlain, 'lineZh') || !hasOwn(innerPlain, 'intent')) {
    throw makeRuntimeError('invalid_reply', 'model reply must contain only lineZh and intent');
  }
  if (typeof innerPlain.lineZh !== 'string' || typeof innerPlain.intent !== 'string') {
    throw makeRuntimeError('invalid_reply', 'model reply lineZh and intent must be strings');
  }

  const validationBody = {
    actorId: PLACEHOLDER_ACTOR_ID,
    styleTag: wireInput.styleTag,
    fallbackZh: wireInput.fallbackZh,
    allowedFacts: wireInput.allowedFacts.slice(),
    recentMemories: wireInput.recentMemories.slice(),
  };
  const verified = LocalNpcLlmAdapter.validateCandidate(innerPlain, validationBody);
  if (!verified) {
    throw makeRuntimeError('invalid_reply', 'model reply failed prefix, length, fact, or intent validation');
  }
  const canonical = JSON.stringify({ lineZh: verified.lineZh, intent: verified.intent });
  if (canonical.length > MAX_RAW_REPLY_CHARS) {
    throw makeRuntimeError('reply_too_large', 'canonical reply exceeds 1024 character limit');
  }
  return canonical;
}

/**
 * Creates a fail-closed loopback HTTP transport compatible with
 * `LocalNpcLlmAdapter`'s `transport` option.
 *
 * Does not install its own timers; timeout enforcement relies strictly on
 * `LocalNpcLlmAdapter`'s existing 600 ms first-token and 1400 ms total limits
 * via `params.signal`. Call `transport.dispose()` to permanently revoke the
 * transport and abort all in-flight requests and body readers.
 *
 * @param {object} options
 * @param {typeof fetch} options.fetchImpl Explicit fetch implementation (never falls back to globalThis.fetch).
 * @param {string} options.provider Provider identifier (currently only `'ollama'` is enabled).
 * @param {string} options.endpoint Exact loopback literal URL with explicit port and fixed path `/api/generate`.
 * @param {string} options.model User-selected installed local model name.
 * @param {() => boolean} [options.isEnabled] Optional gate re-checked before send, while reading, and before return.
 * @param {() => boolean} [options.isSessionActive] Optional session gate re-checked across the request lifecycle.
 * @param {AbortSignal} [options.signal] Optional transport-level revocation signal.
 * @returns {((params: {
 *   provider: string,
 *   endpoint: string,
 *   body: object,
 *   signal: AbortSignal,
 *   redirect: 'error',
 *   onFirstToken?: () => void
 * }) => Promise<string>) & { dispose: () => void }}
 */
export function createLocalDialogueTransport(options) {
  const opts = readPlain(options, OPTION_KEYS.size, OPTION_KEYS);
  if (!opts) {
    throw makeConfigError('invalid_options', 'options must be a plain object with allowed keys only');
  }
  if (typeof opts.fetchImpl !== 'function') {
    throw makeConfigError('missing_fetch', 'fetchImpl must be a function');
  }
  const providerRes = validateProvider(opts.provider);
  if (!providerRes.ok) {
    throw makeConfigError(providerRes.reason, providerRes.detail, { provider: providerRes.provider });
  }
  const endpointRes = validateEndpoint(opts.endpoint, providerRes.spec.path);
  if (!endpointRes.ok) {
    throw makeConfigError(endpointRes.reason, endpointRes.detail);
  }
  const modelRes = validateModel(opts.model);
  if (!modelRes.ok) {
    throw makeConfigError(modelRes.reason, modelRes.detail);
  }
  if (opts.isEnabled !== undefined && typeof opts.isEnabled !== 'function') {
    throw makeConfigError('invalid_options', 'isEnabled must be a function when provided');
  }
  if (opts.isSessionActive !== undefined && typeof opts.isSessionActive !== 'function') {
    throw makeConfigError('invalid_options', 'isSessionActive must be a function when provided');
  }
  if (opts.signal !== undefined && !isAbortSignal(opts.signal)) {
    throw makeConfigError('invalid_options', 'signal must be an AbortSignal when provided');
  }

  const fetchImpl = opts.fetchImpl;
  const provider = providerRes.provider;
  const target = Object.freeze({ raw: endpointRes.raw, href: endpointRes.href });
  const model = modelRes.model;
  const isEnabled = opts.isEnabled ?? null;
  const isSessionActive = opts.isSessionActive ?? null;
  const configSignal = opts.signal ?? null;

  let disposed = false;
  const activeControllers = new Set();

  function abortActive(reason) {
    for (const controller of [...activeControllers]) {
      try {
        controller.abort(makeRuntimeError(reason, 'transport request cancelled'));
      } catch {
        // Ignore abort dispatch errors.
      }
    }
    activeControllers.clear();
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    abortActive('revoked');
  }

  function checkActive() {
    if (disposed || configSignal?.aborted) return 'revoked';
    if (isEnabled !== null) {
      let enabled = false;
      try {
        enabled = isEnabled() === true;
      } catch {
        enabled = false;
      }
      if (!enabled) return 'disabled';
    }
    if (isSessionActive !== null) {
      let active = false;
      try {
        active = isSessionActive() === true;
      } catch {
        active = false;
      }
      if (!active) return 'inactive_session';
    }
    return null;
  }

  function invokeFetch(url, init) {
    const thisArg = typeof globalThis !== 'undefined' && fetchImpl === globalThis.fetch ? globalThis : undefined;
    return Reflect.apply(fetchImpl, thisArg, [url, init]);
  }

  async function transport(rawParams) {
    const params = readPlain(rawParams, CALL_KEYS.size, CALL_KEYS);
    if (!params) {
      throw makeConfigError('invalid_request', 'transport arguments must be a plain object with allowed keys');
    }
    const callProvider = validateProvider(params.provider);
    if (!callProvider.ok) {
      throw makeConfigError(callProvider.reason, callProvider.detail, { provider: callProvider.provider });
    }
    if (callProvider.provider !== provider) {
      throw makeConfigError('provider_mismatch', 'request provider does not match configured provider');
    }
    const callEndpoint = validateEndpoint(params.endpoint, SUPPORTED_PROVIDERS[provider].path);
    if (!callEndpoint.ok) {
      throw makeConfigError(callEndpoint.reason, callEndpoint.detail);
    }
    if (callEndpoint.raw !== target.raw) {
      throw makeConfigError('endpoint_mismatch', 'request endpoint does not match configured endpoint');
    }
    if (params.redirect !== 'error') {
      throw makeConfigError('disallowed_redirect', 'redirect must be "error"');
    }
    if (!isAbortSignal(params.signal)) {
      throw makeConfigError('missing_signal', 'signal must be an AbortSignal');
    }
    if (params.onFirstToken !== undefined && typeof params.onFirstToken !== 'function') {
      throw makeConfigError('invalid_callback', 'onFirstToken must be a function when provided');
    }

    const inactiveBefore = checkActive();
    if (inactiveBefore !== null) {
      throw makeRuntimeError(inactiveBefore, 'local dialogue transport is not active');
    }
    if (params.signal.aborted) {
      throw makeRuntimeError('aborted', 'request signal is already aborted');
    }

    const bodyRes = sanitizeRequestBody(params.body);
    if (!bodyRes.ok) {
      throw makeConfigError(bodyRes.reason, 'request body failed validation or size limit');
    }

    const wirePayload = buildOllamaWirePayload(model, bodyRes.wireInput);
    const requestController = new AbortController();
    let abortReason = null;
    let rejectAbort;
    const abortPromise = new Promise((_, reject) => { rejectAbort = reject; });
    // Prevent unhandled rejection when abort fires after a normal completion.
    abortPromise.catch(() => {});

    function triggerAbort(reason) {
      if (abortReason === null) abortReason = reason;
      const err = makeRuntimeError(abortReason, 'request aborted');
      if (!requestController.signal.aborted) {
        try {
          requestController.abort(err);
        } catch {
          // Ignore abort listener failures.
        }
      }
      rejectAbort(err);
    }

    const onCallerAbort = () => triggerAbort('aborted');
    const onConfigAbort = () => triggerAbort('revoked');
    const onInternalAbort = () => {
      const why = requestController.signal.reason?.reason;
      triggerAbort(typeof why === 'string' ? why : 'aborted');
    };

    params.signal.addEventListener('abort', onCallerAbort, { once: true });
    if (configSignal !== null) configSignal.addEventListener('abort', onConfigAbort, { once: true });
    requestController.signal.addEventListener('abort', onInternalAbort, { once: true });
    activeControllers.add(requestController);

    let firstTokenNotified = false;
    const onFirstToken = params.onFirstToken ?? null;
    function notifyFirstTokenOnce() {
      if (firstTokenNotified || requestController.signal.aborted) return;
      const inactive = checkActive();
      if (inactive !== null) {
        triggerAbort(inactive);
        return;
      }
      firstTokenNotified = true;
      if (onFirstToken !== null) {
        try {
          onFirstToken();
        } catch {
          // Isolate optional caller callback errors.
        }
      }
    }

    let response = null;
    let reader = null;
    let readerCancelPromise = null;
    let streamConsumed = false;
    let settled = false;

    function cancelReaderOnce(reason) {
      if (reader === null) return Promise.resolve();
      if (readerCancelPromise === null) {
        readerCancelPromise = cancelReaderSafe(reader, reason);
      }
      return readerCancelPromise;
    }

    try {
      const init = {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          accept: 'application/json',
        },
        body: wirePayload,
        signal: requestController.signal,
        redirect: 'error',
        credentials: 'omit',
        cache: 'no-store',
        mode: 'cors',
        referrer: '',
        referrerPolicy: 'no-referrer',
      };

      let fetchPromise;
      try {
        fetchPromise = Promise.resolve(invokeFetch(target.raw, init));
      } catch (caught) {
        if (requestController.signal.aborted || abortReason !== null) {
          throw makeRuntimeError(abortReason ?? 'aborted', 'request aborted');
        }
        throw makeRuntimeError('network_error', 'local HTTP request failed', { cause: caught });
      }
      fetchPromise.then(
        res => {
          if ((settled || requestController.signal.aborted) && res && res !== response) {
            void cancelBodySafe(res.body, abortReason ?? 'aborted');
          }
        },
        () => {}
      );

      try {
        response = await Promise.race([fetchPromise, abortPromise]);
      } catch (caught) {
        if (requestController.signal.aborted || abortReason !== null) {
          throw makeRuntimeError(abortReason ?? 'aborted', 'request aborted');
        }
        throw makeRuntimeError('network_error', 'local HTTP request failed', { cause: caught });
      }

      const inactiveAfterFetch = checkActive();
      if (inactiveAfterFetch !== null) {
        triggerAbort(inactiveAfterFetch);
        throw makeRuntimeError(inactiveAfterFetch, 'local dialogue transport became inactive');
      }
      if (requestController.signal.aborted) {
        throw makeRuntimeError(abortReason ?? 'aborted', 'request aborted');
      }

      if (!response || typeof response !== 'object') {
        throw makeRuntimeError('invalid_envelope', 'fetch resolved to a non-object response');
      }
      if (response.redirected === true || response.type === 'opaqueredirect') {
        throw makeRuntimeError('redirect_disallowed', 'redirect responses are forbidden');
      }
      if (response.type === 'opaque' || response.type === 'error') {
        throw makeRuntimeError('invalid_response_type', 'opaque or error responses are forbidden');
      }
      if (typeof response.url === 'string' && response.url.length > 0
          && response.url !== target.raw && response.url !== target.href) {
        throw makeRuntimeError('redirect_disallowed', 'response URL does not match requested loopback endpoint');
      }
      if (typeof response.status !== 'number' || !Number.isInteger(response.status)) {
        throw makeRuntimeError('invalid_status', 'response status is missing or invalid');
      }
      if (response.status >= 300 && response.status < 400) {
        throw makeRuntimeError('redirect_disallowed', 'redirect status codes are forbidden', { status: response.status });
      }
      if (response.status !== 200) {
        throw makeRuntimeError('http_status', `unexpected HTTP status ${response.status}`, { status: response.status });
      }
      if (!response.headers || typeof response.headers.get !== 'function') {
        throw makeRuntimeError('invalid_content_type', 'response headers are unavailable');
      }
      const contentType = response.headers.get('content-type');
      if (!isValidJsonContentType(contentType)) {
        throw makeRuntimeError('invalid_content_type', 'response content-type must be application/json (UTF-8)');
      }
      const contentLength = response.headers.get('content-length');
      if (contentLength !== null && contentLength !== undefined && contentLength !== '') {
        if (typeof contentLength !== 'string' || !DIGITS_RE.test(contentLength.trim())) {
          throw makeRuntimeError('response_too_large', 'response content-length header is invalid');
        }
        const declared = Number(contentLength.trim());
        if (!Number.isSafeInteger(declared) || declared > MAX_ENVELOPE_BYTES) {
          throw makeRuntimeError('response_too_large', 'response content-length exceeds envelope limit');
        }
      }

      const bodyStream = response.body;
      if (!bodyStream || typeof bodyStream.getReader !== 'function' || bodyStream.locked === true) {
        throw makeRuntimeError('unreadable_body', 'response body must be an unlocked ReadableStream');
      }
      reader = bodyStream.getReader();
      const onReaderAbort = () => {
        void cancelReaderOnce(abortReason ?? 'aborted');
      };
      requestController.signal.addEventListener('abort', onReaderAbort, { once: true });

      const decoder = new TextDecoder('utf-8', { fatal: true });
      let totalBytes = 0;
      let decodedText = '';
      let partialFailed = false;

      try {
        while (true) {
          const inactiveLoop = checkActive();
          if (inactiveLoop !== null) {
            triggerAbort(inactiveLoop);
            throw makeRuntimeError(inactiveLoop, 'local dialogue transport became inactive');
          }
          if (requestController.signal.aborted) {
            throw makeRuntimeError(abortReason ?? 'aborted', 'request aborted');
          }
          let step;
          try {
            const readPromise = Promise.resolve(reader.read());
            readPromise.catch(() => {});
            step = await Promise.race([readPromise, abortPromise]);
          } catch (caught) {
            if (requestController.signal.aborted || abortReason !== null) {
              throw makeRuntimeError(abortReason ?? 'aborted', 'request aborted');
            }
            throw makeRuntimeError('network_error', 'response stream read failed', { cause: caught });
          }
          if (!step || typeof step !== 'object') {
            throw makeRuntimeError('invalid_chunk', 'stream reader returned an invalid chunk record');
          }
          if (step.done === true) {
            streamConsumed = true;
            break;
          }
          const rawChunk = step.value;
          if (!ArrayBuffer.isView(rawChunk)) {
            throw makeRuntimeError('invalid_chunk', 'stream chunk must be a binary view');
          }
          if (rawChunk.byteLength === 0) continue;
          totalBytes += rawChunk.byteLength;
          if (totalBytes > MAX_ENVELOPE_BYTES) {
            throw makeRuntimeError('response_too_large', 'response body exceeds envelope byte limit');
          }
          const bytes = rawChunk instanceof Uint8Array
            ? rawChunk
            : new Uint8Array(rawChunk.buffer, rawChunk.byteOffset, rawChunk.byteLength);
          try {
            decodedText += decoder.decode(bytes, { stream: true });
          } catch {
            throw makeRuntimeError('invalid_utf8', 'response body contains invalid UTF-8');
          }
          if (!firstTokenNotified && !partialFailed) {
            const probe = inspectPartialOllamaEnvelope(decodedText, model);
            if (probe.failed) {
              partialFailed = true;
            } else if (!probe.complete && probe.hasContent) {
              notifyFirstTokenOnce();
              if (requestController.signal.aborted) {
                throw makeRuntimeError(abortReason ?? 'aborted', 'request aborted');
              }
            }
          }
        }
        try {
          decodedText += decoder.decode();
        } catch {
          throw makeRuntimeError('invalid_utf8', 'response body ended with an incomplete UTF-8 sequence');
        }
      } finally {
        requestController.signal.removeEventListener('abort', onReaderAbort);
      }

      const inactiveAfterRead = checkActive();
      if (inactiveAfterRead !== null) {
        triggerAbort(inactiveAfterRead);
        throw makeRuntimeError(inactiveAfterRead, 'local dialogue transport became inactive');
      }
      if (requestController.signal.aborted) {
        throw makeRuntimeError(abortReason ?? 'aborted', 'request aborted');
      }

      const canonical = parseAndValidateOllamaEnvelope(decodedText, model, bodyRes.wireInput);
      const inactiveFinal = checkActive();
      if (inactiveFinal !== null) {
        triggerAbort(inactiveFinal);
        throw makeRuntimeError(inactiveFinal, 'local dialogue transport became inactive');
      }
      notifyFirstTokenOnce();
      if (requestController.signal.aborted) {
        throw makeRuntimeError(abortReason ?? 'aborted', 'request aborted');
      }
      return canonical;
    } finally {
      settled = true;
      activeControllers.delete(requestController);
      params.signal.removeEventListener('abort', onCallerAbort);
      if (configSignal !== null) configSignal.removeEventListener('abort', onConfigAbort);
      requestController.signal.removeEventListener('abort', onInternalAbort);
      if (reader !== null) {
        if (!streamConsumed) {
          await cancelReaderOnce(abortReason ?? 'cancelled');
        }
        try {
          reader.releaseLock();
        } catch {
          // Ignore releaseLock errors after cancel.
        }
      } else if (response !== null && !streamConsumed) {
        await cancelBodySafe(response.body, abortReason ?? 'cancelled');
      }
    }
  }

  Object.defineProperty(transport, 'dispose', {
    value: dispose,
    enumerable: true,
    writable: false,
    configurable: false,
  });
  return Object.freeze(transport);
}
