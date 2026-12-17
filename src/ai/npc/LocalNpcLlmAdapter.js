import { isSafePublicText } from './NpcKnowledge.js';

const INTENTS = new Set(['CHAT', 'RUMOR', 'TRADE', 'GIFT', 'RECRUIT', 'THREATEN', 'UNKNOWN']);
const PROVIDERS = new Set(['ollama', 'llama.cpp', 'mlx']);
const PREFIXES = Object.freeze(['', '嗯，', '唉，', '你听，']);
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const FIRST_TOKEN_TIMEOUT_MS = 600;
const TOTAL_TIMEOUT_MS = 1400;
const MAX_BODY_CHARS = 550;
const MAX_RAW_REPLY_CHARS = 1024;
const MAX_LIST_LEN = 512;
const MAX_FRAME_SAMPLES = 4096;

const HAN_LINE_RE = /^[\p{Script=Han}，。！？、…“”‘’：]+$/u;
const NUMERAL_RE = /[零〇一二三四五六七八九十百千万亿两壹贰叁肆伍陆柒捌玖拾佰仟]/u;
const LOOPBACK_RE = /^https?:\/\/(?:127\.0\.0\.1|localhost|\[::1\]):([1-9]\d{0,4})(\/[a-zA-Z0-9_./-]*)?$/u;

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

function readPlain(value, maxKeys = MAX_LIST_LEN) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null;
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return null;
  const keys = Reflect.ownKeys(value);
  if (keys.length > maxKeys) return null;
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) return null;
    const desc = Object.getOwnPropertyDescriptor(value, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
    out[k] = desc.value;
  }
  return out;
}

function isDenseArray(value, maxLen = MAX_LIST_LEN) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false;
  if (value.length > maxLen) return false;
  if (Reflect.ownKeys(value).length !== value.length + 1) return false;
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
  }
  return true;
}

function clean(text) {
  return typeof text === 'string' && text.length > 0 && [...text].length <= 42
    && HAN_LINE_RE.test(text) && !NUMERAL_RE.test(text) && isSafePublicText(text);
}

function isAllowedProvider(provider) {
  return typeof provider === 'string' && PROVIDERS.has(provider.toLowerCase());
}

function isLoopbackEndpoint(endpoint) {
  if (typeof endpoint !== 'string') return false;
  // Match the raw authority, before URL normalization can turn aliases into loopback.
  const match = LOOPBACK_RE.exec(endpoint);
  if (!match) return false;
  const port = Number(match[1]);
  if (!Number.isSafeInteger(port) || port < 1 || port > 65535) return false;
  const pathname = match[2] ?? '';
  return !pathname.includes('..') && !pathname.includes('//');
}

function hasValidTimers(timers) {
  return Boolean(timers && typeof timers.setTimeout === 'function' && typeof timers.clearTimeout === 'function');
}

function canRun(endpoint, performance) {
  if (!isLoopbackEndpoint(endpoint)) return false;
  const perf = performance === undefined ? {} : readPlain(performance);
  if (!perf || perf.inCombat === true || perf.busy === true || perf.online === true) return false;
  if (perf.frameMs === undefined) return true;
  if (!isDenseArray(perf.frameMs, MAX_FRAME_SAMPLES)) return false;
  const recent = perf.frameMs.slice(-30);
  if (!recent.every(ms => typeof ms === 'number' && Number.isFinite(ms) && ms >= 0)) return false;
  recent.sort((a, b) => a - b);
  return !recent.length || recent[Math.ceil(recent.length * 0.95) - 1] <= 22;
}

function buildRequestBody(rawRequest) {
  const request = readPlain(rawRequest);
  if (!request) return null;
  if (typeof request.actorId !== 'string' || !request.actorId.trim() || !clean(request.fallbackZh)) return null;
  const rawFacts = request.allowedFacts === undefined ? [] : request.allowedFacts;
  const rawMemories = request.recentMemories === undefined ? [] : request.recentMemories;
  if (!isDenseArray(rawFacts) || !isDenseArray(rawMemories)) return null;
  const body = {
    actorId: request.actorId,
    styleTag: typeof request.styleTag === 'string' && request.styleTag.trim() ? request.styleTag : 'plain',
    allowedFacts: rawFacts.filter(clean).slice(0, 4),
    recentMemories: rawMemories.filter(clean).slice(-2),
    fallbackZh: request.fallbackZh,
  };
  if (request.playerText !== undefined && isSafePublicText(request.playerText)) {
    body.playerText = [...request.playerText].slice(0, 80).join('');
  }
  return body;
}

function validateCandidate(rawCandidate, rawBody, validateLine, options = {}) {
  const reply = readPlain(rawCandidate, 4);
  const body = readPlain(rawBody);
  const opts = options === undefined ? {} : readPlain(options);
  if (!reply || !body || !opts || !clean(body.fallbackZh)) return null;
  const allowSource = opts.allowSource === true;
  const keys = Object.keys(reply);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (k !== 'lineZh' && k !== 'intent' && !(allowSource && k === 'source')) return null;
  }
  if (hasOwn(reply, 'source') && reply.source !== 'local') return null;
  const intent = hasOwn(reply, 'intent') ? reply.intent : 'UNKNOWN';
  if (typeof intent !== 'string' || !INTENTS.has(intent)) return null;
  if (!hasOwn(reply, 'lineZh')) {
    return typeof body.playerText === 'string' && body.playerText.length > 0
      && isSafePublicText(body.playerText) && intent !== 'UNKNOWN'
      ? Object.freeze({ source: 'local', lineZh: body.fallbackZh, intent })
      : null;
  }
  const { lineZh } = reply;
  if (!clean(lineZh)) return null;
  // A fluent sentence is not evidence. Permit only grounded clauses with optional
  // conversational particles, even if the host's additional validator is permissive.
  const clauses = opts.clauses !== undefined
    ? (isDenseArray(opts.clauses) ? opts.clauses : null)
    : [body.fallbackZh, ...(isDenseArray(body.allowedFacts) ? body.allowedFacts : []),
      ...(isDenseArray(body.recentMemories) ? body.recentMemories : [])];
  if (!clauses || !clauses.some(text => clean(text) && PREFIXES.some(prefix => prefix + text === lineZh))) {
    return null;
  }
  if (typeof validateLine === 'function') {
    try {
      if (validateLine(lineZh, body) !== true) return null;
    } catch {
      return null;
    }
  }
  return Object.freeze({ source: 'local', lineZh, intent });
}

function parse(raw, body, validateLine) {
  if (typeof raw !== 'string' || raw.length > MAX_RAW_REPLY_CHARS) return null;
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  return validateCandidate(parsed, body, validateLine);
}

function safeFallbackOf(rawRequest) {
  if (!rawRequest || typeof rawRequest !== 'object') return '';
  const desc = Object.getOwnPropertyDescriptor(rawRequest, 'fallbackZh');
  return desc && hasOwn(desc, 'value') && typeof desc.value === 'string' ? desc.value : '';
}

export class LocalNpcLlmAdapter {
  static isAllowedProvider = isAllowedProvider;
  static isLoopbackEndpoint = isLoopbackEndpoint;
  static canRun = canRun;
  static buildRequestBody = buildRequestBody;
  static validateCandidate = validateCandidate;

  #pending = new Set();
  #disposed = false;
  #config;

  constructor(options = {}) {
    const raw = options && typeof options === 'object' ? options : {};
    const {
      enabled = false,
      provider,
      endpoint,
      transport,
      timers = globalThis,
      validateLine,
      redirect = 'error',
      remote = false,
    } = raw;
    this.#config = { enabled, provider, endpoint, transport, timers, validateLine, redirect, remote };
  }

  get provider() {
    return isAllowedProvider(this.#config.provider) ? this.#config.provider.toLowerCase() : null;
  }

  isConfigured() {
    const { enabled, provider, endpoint, transport, timers, redirect, remote } = this.#config;
    return !this.#disposed && enabled === true && remote !== true && redirect === 'error'
      && typeof transport === 'function' && isAllowedProvider(provider)
      && isLoopbackEndpoint(endpoint) && hasValidTimers(timers);
  }

  suggest(request, performance = {}) {
    const { provider, endpoint, transport, timers, validateLine } = this.#config;
    const immediate = Object.freeze({ source: 'deterministic', lineZh: safeFallbackOf(request), intent: 'UNKNOWN' });
    const skipped = Object.freeze({ immediate, candidate: Promise.resolve(immediate), cancel() {} });
    if (!this.isConfigured() || !canRun(endpoint, performance)) return skipped;
    const body = buildRequestBody(request);
    if (!body || JSON.stringify(body).length > MAX_BODY_CHARS) return skipped;
    const controller = new AbortController();
    let resolve;
    let first;
    let total;
    let settled = false;
    let firstTokenSeen = false;
    const candidate = new Promise(done => { resolve = done; });
    const finish = result => {
      if (settled) return;
      settled = true;
      this.#pending.delete(cancel);
      timers.clearTimeout(first);
      timers.clearTimeout(total);
      resolve(result ?? immediate);
      if (!result) controller.abort();
    };
    const cancel = () => finish(null);
    this.#pending.add(cancel);
    first = timers.setTimeout(cancel, FIRST_TOKEN_TIMEOUT_MS);
    total = timers.setTimeout(cancel, TOTAL_TIMEOUT_MS);
    try {
      // Transport is injected by the host. It must enforce redirect:error and
      // return only final JSON text. Provider envelopes and redirects fail closed.
      const reply = transport({
        provider,
        endpoint,
        body: structuredClone(body),
        signal: controller.signal,
        redirect: 'error',
        onFirstToken: () => {
          if (!settled && !firstTokenSeen) {
            firstTokenSeen = true;
            timers.clearTimeout(first);
          }
        },
      });
      Promise.resolve(reply).then(raw => {
        if (!settled) finish(parse(raw, body, validateLine));
      }, cancel);
    } catch {
      cancel();
    }
    return Object.freeze({ immediate, candidate, cancel });
  }

  dispose() {
    if (this.#disposed) return;
    this.#disposed = true;
    for (const cancel of [...this.#pending]) cancel();
  }
}
