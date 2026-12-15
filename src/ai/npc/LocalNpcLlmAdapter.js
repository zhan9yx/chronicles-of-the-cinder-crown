const intents = new Set(['CHAT', 'RUMOR', 'TRADE', 'GIFT', 'RECRUIT', 'THREATEN', 'UNKNOWN']);
const providers = new Set(['ollama', 'llama.cpp', 'mlx']);
const clean = text => typeof text === 'string' && !!text.trim() && [...text].length <= 42
  && /^[\p{Script=Han}，。！？、…“”‘’：]+$/u.test(text)
  && !/[零〇一二三四五六七八九十百千万亿两壹贰叁肆伍陆柒捌玖拾佰仟]|亲密度|好感度|幸运值|隐藏幸运|仇恨值/u.test(text);

function canRun(endpoint, performance) {
  // Match the raw authority, before URL normalization can turn aliases into loopback.
  const match = typeof endpoint === 'string'
    && /^https?:\/\/(?:127\.0\.0\.1|localhost|\[::1\]):([1-9]\d{0,4})(?:\/[a-zA-Z0-9_./-]*)?$/u.exec(endpoint);
  if (!match || Number(match[1]) > 65535 || performance.inCombat) return false;
  const recent = (performance.frameMs ?? []).slice(-30);
  if (!recent.every(ms => Number.isFinite(ms) && ms >= 0)) return false;
  recent.sort((a, b) => a - b);
  return !recent.length || recent[Math.ceil(recent.length * 0.95) - 1] <= 22;
}

function prompt(request) {
  const body = {
    actorId: request.actorId, styleTag: request.styleTag,
    allowedFacts: (request.allowedFacts ?? []).filter(clean).slice(0, 4),
    recentMemories: (request.recentMemories ?? []).filter(clean).slice(-2),
    fallbackZh: request.fallbackZh,
  };
  if (typeof request.playerText === 'string') body.playerText = [...request.playerText].slice(0, 80).join('');
  return body;
}

function parse(raw, body, validateLine) {
  if (typeof raw !== 'string' || raw.length > 1024) return null;
  const reply = JSON.parse(raw);
  if (!reply || Array.isArray(reply) || typeof reply !== 'object'
      || Object.keys(reply).some(k => k !== 'lineZh' && k !== 'intent')) return null;
  const intent = Object.hasOwn(reply, 'intent') ? reply.intent : 'UNKNOWN';
  if (!intents.has(intent)) return null;
  if (!Object.hasOwn(reply, 'lineZh')) {
    return body.playerText && intent !== 'UNKNOWN' ? { source: 'local', lineZh: body.fallbackZh, intent } : null;
  }
  const { lineZh } = reply;
  if (!clean(lineZh)) return null;
  // A fluent sentence is not evidence. Permit only grounded clauses with optional
  // conversational particles, even if the host's additional validator is permissive.
  const clauses = [body.fallbackZh, ...body.allowedFacts, ...body.recentMemories];
  if (!clauses.some(text => ['', '嗯，', '唉，', '你听，'].some(prefix => prefix + text === lineZh))
      || (validateLine && validateLine(lineZh, body) !== true)) return null;
  return { source: 'local', lineZh, intent };
}

export class LocalNpcLlmAdapter {
  #pending = new Set();
  #disposed = false;
  #config;

  constructor({ enabled = false, provider, endpoint, transport, timers = globalThis, validateLine } = {}) {
    this.#config = { enabled, provider, endpoint, transport, timers, validateLine };
  }

  suggest(request, performance = {}) {
    const { enabled, provider, endpoint, transport, timers, validateLine } = this.#config;
    const immediate = Object.freeze({ source: 'deterministic', lineZh: request.fallbackZh, intent: 'UNKNOWN' });
    const skipped = { immediate, candidate: Promise.resolve(immediate), cancel() {} };
    if (this.#disposed || enabled !== true || typeof transport !== 'function'
        || !providers.has(provider?.toLowerCase()) || !canRun(endpoint, performance)
        || !clean(request.fallbackZh)) return skipped;
    const body = prompt(request);
    if (JSON.stringify(body).length > 550) return skipped;
    const controller = new AbortController();
    let resolve, first, total, settled = false;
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
    first = timers.setTimeout(cancel, 600);
    total = timers.setTimeout(cancel, 1400);
    try {
      // Transport is injected by the host. It must enforce redirect:error and
      // return only final JSON text. Provider envelopes and redirects fail closed.
      const reply = transport({
        provider, endpoint, body: structuredClone(body), signal: controller.signal,
        redirect: 'error', onFirstToken: () => timers.clearTimeout(first),
      });
      Promise.resolve(reply).then(raw => {
        if (!settled) finish(parse(raw, body, validateLine));
      }).catch(cancel);
    } catch {
      cancel();
    }
    return { immediate, candidate, cancel };
  }

  dispose() {
    this.#disposed = true;
    for (const cancel of this.#pending) cancel();
  }
}
