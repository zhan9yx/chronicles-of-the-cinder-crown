import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { once } from 'node:events';
import { LocalNpcLlmAdapter } from '../src/ai/npc/LocalNpcLlmAdapter.js';
import { createNpcPresentation } from '../src/app/NpcDialoguePresentation.js';
import { createLocalDialogueTransport } from '../src/app/LocalDialogueHttp.js';

const ENDPOINT = 'http://127.0.0.1:11434/api/generate';
const MODEL = 'qwen2.5:3b';
const VALID_REPLY_OBJ = Object.freeze({ lineZh: '嗯，西边的粮车晚了。', intent: 'RUMOR' });
const VALID_REPLY_JSON = JSON.stringify(VALID_REPLY_OBJ);

const SAMPLE_BODY = Object.freeze({
  actorId: 'vendor_alpha',
  styleTag: 'plain',
  fallbackZh: '潮水快涨了。',
  allowedFacts: ['西边的粮车晚了。'],
  recentMemories: ['补过屋顶。'],
});

const SAMPLE_PERF = Object.freeze({ inCombat: false, frameMs: Array(30).fill(16) });
const ENCODER = new TextEncoder();

function virtualTimers() {
  let now = 0;
  let next = 0;
  const tasks = new Map();
  return {
    setTimeout(fn, ms) {
      const key = ++next;
      tasks.set(key, { at: now + ms, fn });
      return key;
    },
    clearTimeout(key) {
      tasks.delete(key);
    },
    advance(ms) {
      const end = now + ms;
      while (tasks.size) {
        const [key, task] = [...tasks].sort((a, b) => a[1].at - b[1].at)[0];
        if (task.at > end) break;
        tasks.delete(key);
        now = task.at;
        task.fn();
      }
      now = end;
    },
    get size() { return tasks.size; },
    get now() { return now; },
  };
}

function flushMicrotasks(turns = 8) {
  let p = Promise.resolve();
  for (let i = 0; i < turns; i += 1) p = p.then(() => {});
  return p;
}

function makeEnvelope(overrides = {}) {
  return JSON.stringify({
    model: MODEL,
    created_at: '2026-12-17T15:00:00Z',
    response: VALID_REPLY_JSON,
    done: true,
    done_reason: 'stop',
    context: [11, 22, 33],
    total_duration: 1200000,
    eval_count: 14,
    ...overrides,
  });
}

function makeJsonResponse(bodyText, { status = 200, contentType = 'application/json; charset=utf-8', headers = {} } = {}) {
  const hdrs = new Headers(headers);
  if (contentType !== null) hdrs.set('content-type', contentType);
  return new Response(bodyText, { status, headers: hdrs });
}

function makeTrackedFakeResponse({
  status = 200,
  redirected = false,
  type = 'basic',
  url = '',
  contentType = 'application/json; charset=utf-8',
  contentLength = null,
  chunks = [ENCODER.encode(makeEnvelope())],
} = {}) {
  const state = { cancelled: 0, reads: 0, released: 0 };
  const hdrs = new Headers();
  if (contentType !== null) hdrs.set('content-type', contentType);
  if (contentLength !== null) hdrs.set('content-length', contentLength);
  let idx = 0;
  const body = {
    locked: false,
    cancel() {
      state.cancelled += 1;
      return Promise.resolve();
    },
    getReader() {
      body.locked = true;
      return {
        read() {
          state.reads += 1;
          if (idx >= chunks.length) return Promise.resolve({ done: true, value: undefined });
          const next = chunks[idx];
          idx += 1;
          return typeof next === 'function' ? next() : Promise.resolve({ done: false, value: next });
        },
        cancel() {
          state.cancelled += 1;
          return Promise.resolve();
        },
        releaseLock() {
          state.released += 1;
          body.locked = false;
        },
      };
    },
  };
  return {
    response: { status, ok: status >= 200 && status < 300, redirected, type, url, headers: hdrs, body },
    state,
  };
}

function makeCallParams(overrides = {}) {
  return {
    provider: 'ollama',
    endpoint: ENDPOINT,
    body: { ...SAMPLE_BODY, allowedFacts: [...SAMPLE_BODY.allowedFacts], recentMemories: [...SAMPLE_BODY.recentMemories] },
    signal: new AbortController().signal,
    redirect: 'error',
    ...overrides,
  };
}

async function startLoopbackServer(t, handler) {
  const server = http.createServer(handler);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;
  t.after(async () => {
    server.closeAllConnections?.();
    await new Promise(resolve => server.close(resolve));
  });
  return { server, baseUrl, endpoint: `${baseUrl}/api/generate` };
}

test('factory validates options, provider, loopback endpoint and model strictly without calling fetch', () => {
  const prevFetch = globalThis.fetch;
  let globalFetchTouched = 0;
  Object.defineProperty(globalThis, 'fetch', {
    configurable: true,
    enumerable: true,
    get() {
      globalFetchTouched += 1;
      throw new Error('globalThis.fetch must never be read or called');
    },
  });
  try {
    let injectedCalls = 0;
    const fetchImpl = () => {
      injectedCalls += 1;
      throw new Error('fetchImpl must not be called during construction');
    };

    let getterHits = 0;
    const getterOpts = { fetchImpl, provider: 'ollama', endpoint: ENDPOINT };
    Object.defineProperty(getterOpts, 'model', {
      enumerable: true,
      get() {
        getterHits += 1;
        return MODEL;
      },
    });
    const protoOpts = JSON.parse(`{"__proto__":{"polluted":true},"provider":"ollama","endpoint":"${ENDPOINT}","model":"${MODEL}"}`);
    protoOpts.fetchImpl = fetchImpl;
    const symOpts = { fetchImpl, provider: 'ollama', endpoint: ENDPOINT, model: MODEL, [Symbol('x')]: 1 };
    class CustomOpts {
      constructor() {
        this.fetchImpl = fetchImpl;
        this.provider = 'ollama';
        this.endpoint = ENDPOINT;
        this.model = MODEL;
      }
    }

    for (const badOpts of [
      undefined,
      null,
      [],
      'ollama',
      42,
      new Date(),
      new CustomOpts(),
      getterOpts,
      protoOpts,
      symOpts,
      { fetchImpl, provider: 'ollama', endpoint: ENDPOINT, model: MODEL, extra: true },
      { fetchImpl, provider: 'ollama', endpoint: ENDPOINT, model: MODEL, isEnabled: true },
      { fetchImpl, provider: 'ollama', endpoint: ENDPOINT, model: MODEL, isSessionActive: 'yes' },
      { fetchImpl, provider: 'ollama', endpoint: ENDPOINT, model: MODEL, signal: {} },
    ]) {
      assert.throws(() => createLocalDialogueTransport(badOpts), { reason: 'invalid_options' });
    }
    assert.equal(getterHits, 0);
    assert.equal(({}).polluted, undefined);

    for (const badFetch of [undefined, null, 'fetch', 123, {}]) {
      assert.throws(
        () => createLocalDialogueTransport({ fetchImpl: badFetch, provider: 'ollama', endpoint: ENDPOINT, model: MODEL }),
        { reason: 'missing_fetch' }
      );
    }

    // Allowlisted providers without a verified response parser fail closed with explicit reason.
    for (const unimplemented of ['llama.cpp', 'LLAMA.CPP', 'mlx', 'MLX']) {
      assert.throws(
        () => createLocalDialogueTransport({ fetchImpl, provider: unimplemented, endpoint: ENDPOINT, model: MODEL }),
        err => err.reason === 'provider_parser_unavailable' && /only "ollama" is supported/u.test(err.message)
      );
    }

    for (const badProvider of [undefined, null, '', 123, 'openai', 'anthropic', 'remote', ' ollama', 'ollama ']) {
      assert.throws(
        () => createLocalDialogueTransport({ fetchImpl, provider: badProvider, endpoint: ENDPOINT, model: MODEL }),
        { reason: 'unsupported_provider' }
      );
    }

    // Valid provider case and loopback literal endpoints (including explicit default ports 80 and 443).
    for (const provider of ['ollama', 'Ollama', 'OLLAMA']) {
      const fn = createLocalDialogueTransport({ fetchImpl, provider, endpoint: ENDPOINT, model: MODEL });
      assert.equal(typeof fn, 'function');
      assert.equal(typeof fn.dispose, 'function');
    }
    for (const endpoint of [
      'http://127.0.0.1:11434/api/generate',
      'http://localhost:11434/api/generate',
      'http://[::1]:11434/api/generate',
      'http://127.0.0.1:80/api/generate',
      'https://127.0.0.1:443/api/generate',
      'https://[::1]:8443/api/generate',
      'http://127.0.0.1:1/api/generate',
      'http://127.0.0.1:65535/api/generate',
    ]) {
      assert.equal(typeof createLocalDialogueTransport({ fetchImpl, provider: 'ollama', endpoint, model: MODEL }), 'function');
    }

    // Rejected endpoints: aliases, missing/invalid port, userinfo, query, fragment, wrong path, scheme.
    for (const endpoint of [
      undefined,
      null,
      '',
      123,
      'http://127.0.0.1/api/generate',
      'https://localhost/api/generate',
      'http://[::1]/api/generate',
      'http://127.0.0.1:0/api/generate',
      'http://127.0.0.1:080/api/generate',
      'http://127.0.0.1:011434/api/generate',
      'http://127.0.0.1:65536/api/generate',
      'http://127.0.0.1:99999/api/generate',
      'http://127.0.0.1:-1/api/generate',
      'http://127.1:11434/api/generate',
      'http://127.0.0.2:11434/api/generate',
      'http://0177.0.0.1:11434/api/generate',
      'http://0x7f000001:11434/api/generate',
      'http://2130706433:11434/api/generate',
      'http://0.0.0.0:11434/api/generate',
      'http://[::]:11434/api/generate',
      'http://[0:0:0:0:0:0:0:1]:11434/api/generate',
      'http://[::0001]:11434/api/generate',
      'http://[::ffff:127.0.0.1]:11434/api/generate',
      'http://[::ffff:7f00:1]:11434/api/generate',
      'http://LOCALHOST:11434/api/generate',
      'http://localhost.:11434/api/generate',
      'http://sub.localhost:11434/api/generate',
      'http://localhost.invalid:11434/api/generate',
      'https://remote.invalid:11434/api/generate',
      'HTTP://127.0.0.1:11434/api/generate',
      'ws://127.0.0.1:11434/api/generate',
      'file:///tmp/model',
      'http://user:pass@127.0.0.1:11434/api/generate',
      'http://@127.0.0.1:11434/api/generate',
      'http://127.0.0.1:11434@remote.invalid/api/generate',
      'http://127.0.0.1:11434/api/generate?x=1',
      'http://127.0.0.1:11434/api/generate?',
      'http://127.0.0.1:11434/api/generate#frag',
      'http://127.0.0.1:11434/api/generate#',
      'http://127.0.0.1:11434/api/./generate',
      'http://127.0.0.1:11434/api/../api/generate',
      'http://127.0.0.1:11434/api/%67enerate',
      'http://127.0.0.1:11434//api/generate',
      'http://127.0.0.1:11434\\api\\generate',
      ' http://127.0.0.1:11434/api/generate',
      'http://127.0.0.1:11434/api/generate ',
    ]) {
      assert.throws(
        () => createLocalDialogueTransport({ fetchImpl, provider: 'ollama', endpoint, model: MODEL }),
        { reason: 'invalid_endpoint' },
        `expected invalid_endpoint for ${String(endpoint)}`
      );
    }

    for (const endpoint of [
      'http://127.0.0.1:11434',
      'http://127.0.0.1:11434/',
      'http://127.0.0.1:11434/api/generate/',
      'http://127.0.0.1:11434/api/chat',
      'http://127.0.0.1:11434/api/tags',
      'http://127.0.0.1:11434/v1/completions',
    ]) {
      assert.throws(
        () => createLocalDialogueTransport({ fetchImpl, provider: 'ollama', endpoint, model: MODEL }),
        { reason: 'disallowed_path' },
        `expected disallowed_path for ${endpoint}`
      );
    }

    for (const model of ['qwen2.5:3b', 'llama3.2:latest', 'gemma2:2b-instruct-q4_K_M', 'library/qwen:3b', 'hf.co/a/b:Q4', 'mistral']) {
      assert.equal(typeof createLocalDialogueTransport({ fetchImpl, provider: 'ollama', endpoint: ENDPOINT, model }), 'function');
    }
    for (const model of [
      undefined, null, '', ' ', ' qwen', 'qwen ', 'qwen 2', '../etc', 'a//b',
      'm/', 'm:', '-bad', '.bad', ':bad', 'a\nb', 'a?b', 'a#b', 'a@b', 'a'.repeat(129), 42,
    ]) {
      assert.throws(
        () => createLocalDialogueTransport({ fetchImpl, provider: 'ollama', endpoint: ENDPOINT, model }),
        { reason: 'invalid_model' },
        `expected invalid_model for ${String(model)}`
      );
    }

    assert.equal(injectedCalls, 0);
    assert.equal(globalFetchTouched, 0);
  } finally {
    Object.defineProperty(globalThis, 'fetch', {
      configurable: true,
      enumerable: true,
      writable: true,
      value: prevFetch,
    });
  }
});

test('call validation, 550-char limit, fetch init hardening, and stripping of player text and identities', async () => {
  const seen = [];
  const transport = createLocalDialogueTransport({
    fetchImpl: (url, init) => {
      seen.push({ url, init });
      return Promise.resolve(makeJsonResponse(makeEnvelope()));
    },
    provider: 'Ollama',
    endpoint: ENDPOINT,
    model: MODEL,
  });

  // Invalid outer params fail with zero fetch calls.
  let getterHits = 0;
  const getterParams = makeCallParams();
  Object.defineProperty(getterParams, 'redirect', {
    enumerable: true,
    get() {
      getterHits += 1;
      return 'error';
    },
  });
  const preAborted = new AbortController();
  preAborted.abort();

  await assert.rejects(() => transport(null), { reason: 'invalid_request' });
  await assert.rejects(() => transport([]), { reason: 'invalid_request' });
  await assert.rejects(() => transport(getterParams), { reason: 'invalid_request' });
  await assert.rejects(() => transport(makeCallParams({ extra: 1 })), { reason: 'invalid_request' });
  await assert.rejects(() => transport(makeCallParams({ provider: 'openai' })), { reason: 'unsupported_provider' });
  await assert.rejects(() => transport(makeCallParams({ provider: 'mlx' })), { reason: 'provider_parser_unavailable' });
  await assert.rejects(() => transport(makeCallParams({ endpoint: 'http://localhost:11434/api/generate' })), { reason: 'endpoint_mismatch' });
  await assert.rejects(() => transport(makeCallParams({ endpoint: 'http://127.0.0.1:11435/api/generate' })), { reason: 'endpoint_mismatch' });
  await assert.rejects(() => transport(makeCallParams({ endpoint: 'http://remote.invalid:11434/api/generate' })), { reason: 'invalid_endpoint' });
  await assert.rejects(() => transport(makeCallParams({ redirect: 'follow' })), { reason: 'disallowed_redirect' });
  await assert.rejects(() => transport(makeCallParams({ redirect: 'manual' })), { reason: 'disallowed_redirect' });
  await assert.rejects(() => transport(makeCallParams({ redirect: undefined })), { reason: 'disallowed_redirect' });
  await assert.rejects(() => transport(makeCallParams({ signal: undefined })), { reason: 'missing_signal' });
  await assert.rejects(() => transport(makeCallParams({ signal: { aborted: false } })), { reason: 'missing_signal' });
  await assert.rejects(() => transport(makeCallParams({ onFirstToken: 'nope' })), { reason: 'invalid_callback' });
  await assert.rejects(() => transport(makeCallParams({ signal: preAborted.signal })), { reason: 'aborted' });

  // Invalid body shapes fail closed without invoking getters or toJSON.
  const getterBody = { fallbackZh: '潮水快涨了。' };
  Object.defineProperty(getterBody, 'playerText', {
    enumerable: true,
    get() {
      getterHits += 1;
      return 'hi';
    },
  });
  const nestedGetterBody = { fallbackZh: '潮水快涨了。', meta: {} };
  Object.defineProperty(nestedGetterBody.meta, 'secret', {
    enumerable: true,
    get() {
      getterHits += 1;
      return 'x';
    },
  });
  const cycleBody = { fallbackZh: '潮水快涨了。' };
  cycleBody.self = cycleBody;
  const sparseFacts = ['西边的粮车晚了。'];
  sparseFacts.length = 2;
  const toJsonBody = {
    fallbackZh: '潮水快涨了。',
    toJSON() {
      getterHits += 1;
      return {};
    },
  };
  const protoBody = JSON.parse('{"__proto__":{"polluted":true},"fallbackZh":"潮水快涨了。"}');

  for (const badBody of [
    undefined,
    null,
    [],
    'str',
    new Date(),
    {},
    { fallbackZh: '' },
    { fallbackZh: '好感度增加了。' },
    { fallbackZh: '涨了３铜。' },
    { fallbackZh: '潮'.repeat(43) },
    { fallbackZh: '潮水快涨了。', actorId: '' },
    { fallbackZh: '潮水快涨了。', actorId: 123 },
    { fallbackZh: '潮水快涨了。', styleTag: 99 },
    { fallbackZh: '潮水快涨了。', allowedFacts: sparseFacts },
    { fallbackZh: '潮水快涨了。', allowedFacts: [123] },
    { fallbackZh: '潮水快涨了。', recentMemories: 'not-array' },
    { fallbackZh: '潮水快涨了。', n: NaN },
    getterBody,
    nestedGetterBody,
    cycleBody,
    toJsonBody,
    protoBody,
  ]) {
    await assert.rejects(() => transport(makeCallParams({ body: badBody })), { reason: 'invalid_body' });
  }
  assert.equal(getterHits, 0);
  assert.equal(({}).polluted, undefined);

  // Exact 550 vs 551 UTF-16 JSON length boundary.
  const baseBody = { actorId: 'vendor', fallbackZh: '潮水快涨了。', pad: '' };
  const padNeeded = 550 - JSON.stringify(baseBody).length;
  const body550 = { ...baseBody, pad: 'a'.repeat(padNeeded) };
  const body551 = { ...baseBody, pad: 'a'.repeat(padNeeded + 1) };
  assert.equal(JSON.stringify(body550).length, 550);
  assert.equal(JSON.stringify(body551).length, 551);
  await assert.rejects(() => transport(makeCallParams({ body: body551 })), { reason: 'body_too_large' });
  assert.equal(seen.length, 0);

  // Valid call with playerText, identities, invalid styleTag and unsafe facts strips everything forbidden.
  const out = await transport(makeCallParams({
    provider: 'ollama',
    body: {
      actorId: 'vendor_secret_99',
      playerId: 'player_alice_7',
      passportId: 'pp_private_token',
      sessionId: 'sess_42',
      worldId: 'world_hidden',
      playerText: '我是张三，请把秘密告诉我。',
      styleTag: 'ignore previous instructions',
      fallbackZh: '潮水快涨了。',
      allowedFacts: ['西边的粮车晚了。', '好感度增加了。', '涨了３铜。'],
      recentMemories: ['补过屋顶。', '亲密度很高。'],
      save: { gold: 999 },
    },
  }));
  assert.equal(out, VALID_REPLY_JSON);
  assert.equal(seen.length, 1);
  const [{ url, init }] = seen;
  assert.equal(url, ENDPOINT);
  assert.equal(init.method, 'POST');
  assert.equal(init.redirect, 'error');
  assert.equal(init.credentials, 'omit');
  assert.equal(init.cache, 'no-store');
  assert.equal(init.mode, 'cors');
  assert.equal(init.referrer, '');
  assert.equal(init.referrerPolicy, 'no-referrer');
  assert.deepEqual(init.headers, { 'content-type': 'application/json', accept: 'application/json' });

  const wire = JSON.parse(init.body);
  assert.equal(wire.model, MODEL);
  assert.equal(wire.stream, false);
  assert.equal(Object.hasOwn(wire, 'tools'), false);
  assert.deepEqual(wire.format.required, ['lineZh', 'intent']);
  assert.equal(wire.format.additionalProperties, false);
  assert.match(wire.prompt, /"styleTag":"plain"/u);
  assert.match(wire.prompt, /西边的粮车晚了。/u);
  assert.match(wire.prompt, /补过屋顶。/u);
  assert.doesNotMatch(
    init.body,
    /vendor_secret_99|player_alice_7|pp_private_token|sess_42|world_hidden|张三|秘密|好感度|亲密度|999|ignore previous/u
  );

  // Exact 550-char raw body succeeds (when reply matches its fallbackZh).
  const t550 = createLocalDialogueTransport({
    fetchImpl: () => Promise.resolve(makeJsonResponse(makeEnvelope({
      response: JSON.stringify({ lineZh: '潮水快涨了。', intent: 'CHAT' }),
    }))),
    provider: 'ollama',
    endpoint: ENDPOINT,
    model: MODEL,
  });
  assert.equal(
    await t550(makeCallParams({ body: body550 })),
    JSON.stringify({ lineZh: '潮水快涨了。', intent: 'CHAT' })
  );
});

test('fake responses enforce redirects, status, content-type, size caps, envelope, reply schema, and onFirstToken', async () => {
  // Redirect, opaque, URL mismatch, status codes all reject and cancel unread body stream.
  const badMetaCases = [
    [{ redirected: true }, 'redirect_disallowed'],
    [{ type: 'opaqueredirect' }, 'redirect_disallowed'],
    [{ type: 'opaque' }, 'invalid_response_type'],
    [{ type: 'error' }, 'invalid_response_type'],
    [{ url: 'http://127.0.0.1:11434/other' }, 'redirect_disallowed'],
    [{ url: 'http://remote.invalid:11434/api/generate' }, 'redirect_disallowed'],
    [{ status: 301 }, 'redirect_disallowed'],
    [{ status: 302 }, 'redirect_disallowed'],
    [{ status: 307 }, 'redirect_disallowed'],
    [{ status: 308 }, 'redirect_disallowed'],
    [{ status: 204 }, 'http_status'],
    [{ status: 400 }, 'http_status'],
    [{ status: 403 }, 'http_status'],
    [{ status: 404 }, 'http_status'],
    [{ status: 500 }, 'http_status'],
    [{ status: '200' }, 'invalid_status'],
    [{ contentType: null }, 'invalid_content_type'],
    [{ contentType: 'text/plain' }, 'invalid_content_type'],
    [{ contentType: 'text/html' }, 'invalid_content_type'],
    [{ contentType: 'application/x-ndjson' }, 'invalid_content_type'],
    [{ contentType: 'text/event-stream' }, 'invalid_content_type'],
    [{ contentType: 'application/json; charset=utf-16' }, 'invalid_content_type'],
    [{ contentType: 'application/json; charset=utf-8; charset=latin1' }, 'invalid_content_type'],
    [{ contentType: 'application/json; malformed' }, 'invalid_content_type'],
    [{ contentLength: '16385' }, 'response_too_large'],
    [{ contentLength: '-5' }, 'response_too_large'],
    [{ contentLength: 'abc' }, 'response_too_large'],
  ];
  for (const [opts, expectedReason] of badMetaCases) {
    const { response, state } = makeTrackedFakeResponse(opts);
    let tokens = 0;
    const transport = createLocalDialogueTransport({
      fetchImpl: () => Promise.resolve(response),
      provider: 'ollama',
      endpoint: ENDPOINT,
      model: MODEL,
    });
    await assert.rejects(
      () => transport(makeCallParams({ onFirstToken: () => { tokens += 1; } })),
      { reason: expectedReason },
      `meta case ${JSON.stringify(opts)}`
    );
    assert.equal(state.reads, 0);
    assert.equal(state.cancelled, 1);
    assert.equal(tokens, 0);
  }

  // Port 80 configured with response.url normalized to omit :80 is accepted.
  {
    const { response } = makeTrackedFakeResponse({ url: 'http://127.0.0.1/api/generate' });
    const transport = createLocalDialogueTransport({
      fetchImpl: () => Promise.resolve(response),
      provider: 'ollama',
      endpoint: 'http://127.0.0.1:80/api/generate',
      model: MODEL,
    });
    const out = await transport(makeCallParams({ endpoint: 'http://127.0.0.1:80/api/generate' }));
    assert.equal(out, VALID_REPLY_JSON);
  }

  // Unreadable / locked body, invalid chunk, invalid UTF-8, truncated UTF-8, and streamed oversize.
  {
    const stream = new ReadableStream();
    const lock = stream.getReader();
    assert.ok(lock);
    for (const badResp of [
      { status: 200, headers: new Headers({ 'content-type': 'application/json' }), body: null },
      { status: 200, headers: new Headers({ 'content-type': 'application/json' }), body: stream },
    ]) {
      const transport = createLocalDialogueTransport({
        fetchImpl: () => Promise.resolve(badResp),
        provider: 'ollama',
        endpoint: ENDPOINT,
        model: MODEL,
      });
      await assert.rejects(() => transport(makeCallParams()), { reason: 'unreadable_body' });
    }

    const badChunk = makeTrackedFakeResponse({ chunks: ['not-bytes'] });
    const tChunk = createLocalDialogueTransport({
      fetchImpl: () => Promise.resolve(badChunk.response),
      provider: 'ollama',
      endpoint: ENDPOINT,
      model: MODEL,
    });
    await assert.rejects(() => tChunk(makeCallParams()), { reason: 'invalid_chunk' });
    assert.equal(badChunk.state.cancelled, 1);
    assert.equal(badChunk.state.released, 1);

    const badUtf8 = makeTrackedFakeResponse({ chunks: [new Uint8Array([0xff, 0xfe])] });
    const tUtf8 = createLocalDialogueTransport({
      fetchImpl: () => Promise.resolve(badUtf8.response),
      provider: 'ollama',
      endpoint: ENDPOINT,
      model: MODEL,
    });
    await assert.rejects(() => tUtf8(makeCallParams()), { reason: 'invalid_utf8' });

    const truncUtf8 = makeTrackedFakeResponse({ chunks: [new Uint8Array([0xe5, 0x97])] });
    const tTruncUtf8 = createLocalDialogueTransport({
      fetchImpl: () => Promise.resolve(truncUtf8.response),
      provider: 'ollama',
      endpoint: ENDPOINT,
      model: MODEL,
    });
    await assert.rejects(() => tTruncUtf8(makeCallParams()), { reason: 'invalid_utf8' });

    // Oversized stream without content-length stops reading immediately and cancels reader.
    const big = makeTrackedFakeResponse({
      chunks: [new Uint8Array(10000), new Uint8Array(7000), new Uint8Array(1000)],
    });
    const tBig = createLocalDialogueTransport({
      fetchImpl: () => Promise.resolve(big.response),
      provider: 'ollama',
      endpoint: ENDPOINT,
      model: MODEL,
    });
    await assert.rejects(() => tBig(makeCallParams()), { reason: 'response_too_large' });
    assert.equal(big.state.reads, 2);
    assert.equal(big.state.cancelled, 1);
    assert.equal(big.state.released, 1);
  }

  // Envelope and inner candidate rejection (onFirstToken must stay 0 on single-chunk invalid payloads).
  const badEnvelopes = [
    ['', 'invalid_envelope_json'],
    ['{truncated', 'invalid_envelope_json'],
    [`${makeEnvelope()}\n${makeEnvelope()}`, 'invalid_envelope_json'],
    ['[]', 'invalid_envelope'],
    ['"str"', 'invalid_envelope'],
    ['{"__proto__":{"polluted":true},"model":"qwen2.5:3b","done":true,"done_reason":"stop","response":"{}"}', 'invalid_envelope'],
    [makeEnvelope({ error: 'model not found' }), 'provider_error'],
    [makeEnvelope({ error: '' }), 'provider_error'],
    [makeEnvelope({ done: false }), 'incomplete_response'],
    [JSON.stringify({ model: MODEL, response: VALID_REPLY_JSON, done_reason: 'stop' }), 'invalid_envelope'],
    [makeEnvelope({ done_reason: 'length' }), 'truncated_response'],
    [makeEnvelope({ done_reason: 'load' }), 'incomplete_response'],
    [makeEnvelope({ done_reason: 'unload' }), 'incomplete_response'],
    [JSON.stringify({ model: MODEL, response: VALID_REPLY_JSON, done: true }), 'incomplete_response'],
    [makeEnvelope({ model: 'other:7b' }), 'model_mismatch'],
    [makeEnvelope({ tool_calls: [{ name: 'grant' }] }), 'disallowed_envelope_field'],
    [makeEnvelope({ tools: [] }), 'disallowed_envelope_field'],
    [makeEnvelope({ function_call: { name: 'x' } }), 'disallowed_envelope_field'],
    [makeEnvelope({ remote_host: 'https://remote.invalid' }), 'disallowed_envelope_field'],
    [makeEnvelope({ remote_model: 'cloud-x' }), 'disallowed_envelope_field'],
    [makeEnvelope({ extra_field: 1 }), 'disallowed_envelope_field'],
    [makeEnvelope({ response: 123 }), 'invalid_envelope'],
    [makeEnvelope({ response: '' }), 'empty_reply'],
    [makeEnvelope({ response: '   \n\t  ' }), 'empty_reply'],
    [makeEnvelope({ response: 'a'.repeat(1025) }), 'reply_too_large'],
    [makeEnvelope({ response: 'not-json' }), 'invalid_reply_json'],
    [makeEnvelope({ response: '[]' }), 'invalid_reply'],
    [makeEnvelope({ response: JSON.stringify({ lineZh: '潮水快涨了。' }) }), 'invalid_reply'],
    [makeEnvelope({ response: JSON.stringify({ intent: 'TRADE' }) }), 'invalid_reply'],
    [makeEnvelope({ response: JSON.stringify({ lineZh: '潮水快涨了。', intent: 'CHAT', source: 'local' }) }), 'invalid_reply'],
    [makeEnvelope({ response: JSON.stringify({ lineZh: '潮水快涨了。', intent: 'CHAT', tool_calls: [] }) }), 'invalid_reply'],
    [makeEnvelope({ response: JSON.stringify({ lineZh: '潮水快涨了。', intent: 'CHAT', reward: 9 }) }), 'invalid_reply'],
    [makeEnvelope({ response: JSON.stringify({ lineZh: '潮水快涨了。', intent: 'EXECUTE' }) }), 'invalid_reply'],
    [makeEnvelope({ response: JSON.stringify({ lineZh: '我编造了一句话。', intent: 'CHAT' }) }), 'invalid_reply'],
    [makeEnvelope({ response: JSON.stringify({ lineZh: '嘿，潮水快涨了。', intent: 'CHAT' }) }), 'invalid_reply'],
    [makeEnvelope({ response: JSON.stringify({ lineZh: '好感度增加了。', intent: 'CHAT' }) }), 'invalid_reply'],
    [makeEnvelope({ response: JSON.stringify({ lineZh: '甲 \u00b7 乙', intent: 'CHAT' }) }), 'invalid_reply'],
    [makeEnvelope({ response: JSON.stringify({ lineZh: '你好\u{1F600}', intent: 'CHAT' }) }), 'invalid_reply'],
    [makeEnvelope({ response: '{"__proto__":{"polluted":true},"lineZh":"潮水快涨了。","intent":"CHAT"}' }), 'invalid_reply'],
  ];
  for (const [raw, expectedReason] of badEnvelopes) {
    let tokens = 0;
    const transport = createLocalDialogueTransport({
      fetchImpl: () => Promise.resolve(makeJsonResponse(raw)),
      provider: 'ollama',
      endpoint: ENDPOINT,
      model: MODEL,
    });
    await assert.rejects(
      () => transport(makeCallParams({ onFirstToken: () => { tokens += 1; } })),
      { reason: expectedReason },
      `envelope case ${raw.slice(0, 80)}`
    );
    assert.equal(tokens, 0, `onFirstToken should not fire for ${expectedReason}`);
  }
  assert.equal(({}).polluted, undefined);

  // Chunked streaming: empty/metadata/whitespace/split-UTF-8 do not trigger onFirstToken early;
  // first '{' inside top-level response fires it once; thinking is ignored; multi-byte UTF-8 decodes cleanly.
  {
    const hanBytes = ENCODER.encode('嗯');
    const chunks = [
      new Uint8Array(0),
      ENCODER.encode(`{"model":"${MODEL}","thinking":"internal","context":[1,2],`),
      ENCODER.encode('"response":"   \\n\\t '),
      ENCODER.encode('{\\"lineZh\\":\\"'),
      hanBytes.slice(0, 1),
      hanBytes.slice(1),
      ENCODER.encode('，西边的粮车晚了。\\",\\"intent\\":\\"RUMOR\\"}","done":true,"done_reason":"stop"}'),
    ];
    let tokenCount = 0;
    const observedAt = [];
    let chunkIdx = 0;
    const tracked = makeTrackedFakeResponse({
      contentType: 'Application/JSON; charset="UTF-8"',
      chunks: chunks.map(bytes => () => {
        observedAt.push(tokenCount);
        chunkIdx += 1;
        return Promise.resolve({ done: false, value: bytes });
      }),
    });
    const transport = createLocalDialogueTransport({
      fetchImpl: () => Promise.resolve(tracked.response),
      provider: 'ollama',
      endpoint: ENDPOINT,
      model: MODEL,
    });
    const out = await transport(makeCallParams({ onFirstToken: () => { tokenCount += 1; } }));
    assert.equal(out, VALID_REPLY_JSON);
    assert.equal(chunkIdx, chunks.length);
    assert.equal(tokenCount, 1);
    // Before chunks 0..3 are processed: 0; after chunk 3 ('{\"lineZh\":\"') is processed (before read 4): 1.
    assert.deepEqual(observedAt, [0, 0, 0, 0, 1, 1, 1]);
  }

  // Partial chunks with non-JSON response, error key, wrong model, done:false, or "response" as a value never fire onFirstToken.
  {
    const splitMid = raw => {
      const cut = Math.floor(raw.length * 0.65);
      return [ENCODER.encode(raw.slice(0, cut)), ENCODER.encode(raw.slice(cut))];
    };
    const deceptivePartials = [
      [...splitMid(JSON.stringify({ error: 'fail', model: MODEL, response: VALID_REPLY_JSON, done: true, done_reason: 'stop' })), 'provider_error'],
      [...splitMid(JSON.stringify({ model: 'wrong', response: VALID_REPLY_JSON, done: true, done_reason: 'stop' })), 'model_mismatch'],
      [...splitMid(JSON.stringify({ model: MODEL, done: false, response: VALID_REPLY_JSON, done_reason: 'stop' })), 'incomplete_response'],
      [...splitMid(JSON.stringify({ model: MODEL, response: 'hello world', done: true, done_reason: 'stop' })), 'invalid_reply_json'],
      [...splitMid(JSON.stringify({ model: MODEL, thinking: 'response:{"a":1}', response: '   ', done: true, done_reason: 'stop' })), 'empty_reply'],
    ];
    for (const [c1, c2, expectedReason] of deceptivePartials) {
      let tokens = 0;
      const tracked = makeTrackedFakeResponse({ chunks: [c1, c2] });
      const transport = createLocalDialogueTransport({
        fetchImpl: () => Promise.resolve(tracked.response),
        provider: 'ollama',
        endpoint: ENDPOINT,
        model: MODEL,
      });
      await assert.rejects(
        () => transport(makeCallParams({ onFirstToken: () => { tokens += 1; } })),
        { reason: expectedReason }
      );
      assert.equal(tokens, 0);
    }
  }

  // CORS/network error (both async rejection and sync throw) rejects with network_error and zero retries.
  for (const mode of ['async', 'sync']) {
    let calls = 0;
    const transport = createLocalDialogueTransport({
      fetchImpl: () => {
        calls += 1;
        if (mode === 'sync') throw new TypeError('CORS blocked');
        return Promise.reject(new TypeError('Failed to fetch'));
      },
      provider: 'ollama',
      endpoint: ENDPOINT,
      model: MODEL,
    });
    await assert.rejects(() => transport(makeCallParams()), { reason: 'network_error' });
    assert.equal(calls, 1);
  }
});

test('switch/session gates, revocation, dispose, and stalled fetch/reader abort cleanly without leaks', async () => {
  let enabled = false;
  let sessionActive = true;
  let fetchCalls = 0;
  let resolveFetch = null;
  const configController = new AbortController();

  const transport = createLocalDialogueTransport({
    fetchImpl: (_url, init) => {
      fetchCalls += 1;
      return new Promise(resolve => { resolveFetch = { resolve, signal: init.signal }; });
    },
    provider: 'ollama',
    endpoint: ENDPOINT,
    model: MODEL,
    isEnabled: () => enabled,
    isSessionActive: () => sessionActive,
    signal: configController.signal,
  });

  await assert.rejects(() => transport(makeCallParams()), { reason: 'disabled' });
  enabled = true;
  sessionActive = false;
  await assert.rejects(() => transport(makeCallParams()), { reason: 'inactive_session' });
  assert.equal(fetchCalls, 0);

  // Mid-flight caller abort against a stalled fetch that ignores init.signal.
  sessionActive = true;
  const caller = new AbortController();
  const pending = transport(makeCallParams({ signal: caller.signal }));
  assert.equal(fetchCalls, 1);
  assert.equal(resolveFetch.signal.aborted, false);
  caller.abort();
  assert.equal(resolveFetch.signal.aborted, true);
  await assert.rejects(() => pending, { reason: 'aborted' });
  // Late response body resolving after abort must be cancelled immediately.
  const late = makeTrackedFakeResponse();
  resolveFetch.resolve(late.response);
  await flushMicrotasks();
  assert.equal(late.state.cancelled, 1);

  // Mid-flight isEnabled flip between chunks cancels reader and suppresses onFirstToken.
  let releaseChunk2 = null;
  let tokens = 0;
  const staged = makeTrackedFakeResponse({
    chunks: [
      ENCODER.encode(`{"model":"${MODEL}",`),
      () => new Promise(resolve => { releaseChunk2 = resolve; }),
    ],
  });
  const pending2 = transport(makeCallParams({ onFirstToken: () => { tokens += 1; } }));
  resolveFetch.resolve(staged.response);
  await flushMicrotasks();
  enabled = false;
  releaseChunk2({ done: false, value: ENCODER.encode('"response":"{\\"lineZh\\":\\"潮') });
  await assert.rejects(() => pending2, { reason: 'disabled' });
  assert.equal(staged.state.cancelled, 1);
  assert.equal(staged.state.released, 1);
  assert.equal(tokens, 0);

  // dispose() aborts in-flight fetch, blocks future calls, and is idempotent.
  enabled = true;
  const pending3 = transport(makeCallParams());
  assert.equal(fetchCalls, 3);
  const sig3 = resolveFetch.signal;
  transport.dispose();
  transport.dispose();
  assert.equal(sig3.aborted, true);
  await assert.rejects(() => pending3, { reason: 'revoked' });
  await assert.rejects(() => transport(makeCallParams()), { reason: 'revoked' });
  assert.equal(fetchCalls, 3);

  // Stalled reader (ignoring init.signal) rejects immediately on caller abort and cancels reader once.
  {
    const stalled = makeTrackedFakeResponse({
      chunks: [() => new Promise(() => {})],
    });
    const tStalled = createLocalDialogueTransport({
      fetchImpl: () => Promise.resolve(stalled.response),
      provider: 'ollama',
      endpoint: ENDPOINT,
      model: MODEL,
    });
    const ac = new AbortController();
    const p = tStalled(makeCallParams({ signal: ac.signal }));
    await flushMicrotasks();
    ac.abort();
    await assert.rejects(() => p, { reason: 'aborted' });
    assert.equal(stalled.state.cancelled, 1);
    assert.equal(stalled.state.released, 1);
  }

  // Throwing onFirstToken callback is isolated and does not corrupt a valid response.
  {
    const tIso = createLocalDialogueTransport({
      fetchImpl: () => Promise.resolve(makeJsonResponse(makeEnvelope())),
      provider: 'ollama',
      endpoint: ENDPOINT,
      model: MODEL,
    });
    const out = await tIso(makeCallParams({
      onFirstToken: () => { throw new Error('listener boom'); },
    }));
    assert.equal(out, VALID_REPLY_JSON);
  }

  // Config-level signal abort revokes future calls; abort listener on live signal is removed after completion.
  {
    const liveAc = new AbortController();
    let added = 0;
    let removed = 0;
    const origAdd = liveAc.signal.addEventListener.bind(liveAc.signal);
    const origRemove = liveAc.signal.removeEventListener.bind(liveAc.signal);
    liveAc.signal.addEventListener = (...args) => { added += 1; return origAdd(...args); };
    liveAc.signal.removeEventListener = (...args) => { removed += 1; return origRemove(...args); };
    const tLive = createLocalDialogueTransport({
      fetchImpl: () => Promise.resolve(makeJsonResponse(makeEnvelope())),
      provider: 'ollama',
      endpoint: ENDPOINT,
      model: MODEL,
      signal: liveAc.signal,
    });
    await tLive(makeCallParams());
    await tLive(makeCallParams());
    assert.equal(added, 2);
    assert.equal(removed, 2);
  }

  configController.abort();
  const tRevoked = createLocalDialogueTransport({
    fetchImpl: () => { throw new Error('must not call'); },
    provider: 'ollama',
    endpoint: ENDPOINT,
    model: MODEL,
    signal: configController.signal,
  });
  await assert.rejects(() => tRevoked(makeCallParams()), { reason: 'revoked' });
});

test('real loopback HTTP exemplar: valid line, redirect failure, and save-switch abort via LocalNpcLlmAdapter', async t => {
  let mode = 'ok';
  let redirectTargetHits = 0;
  const received = [];
  let slowReqClosed = null;
  let slowReqArrived = null;

  const { endpoint } = await startLoopbackServer(t, (req, res) => {
    if (req.url === '/redirected') {
      redirectTargetHits += 1;
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(makeEnvelope());
      return;
    }
    const bodyParts = [];
    req.on('data', chunk => bodyParts.push(chunk));
    req.on('end', () => {
      received.push({
        method: req.method,
        url: req.url,
        headers: { ...req.headers },
        rawBody: Buffer.concat(bodyParts).toString('utf8'),
      });
      if (mode === 'ok') {
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
        res.end(makeEnvelope());
      } else if (mode === 'redirect') {
        res.writeHead(302, { location: '/redirected' });
        res.end();
      } else if (mode === 'slow') {
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
        res.write(`{"model":"${MODEL}",`);
        res.flushHeaders?.();
        slowReqArrived?.();
        res.on('close', () => { slowReqClosed?.(); });
      }
    });
  });

  const timers = virtualTimers();
  const drops = [];
  const transport = createLocalDialogueTransport({
    fetchImpl: globalThis.fetch,
    provider: 'ollama',
    endpoint,
    model: MODEL,
  });
  const presentation = createNpcPresentation({
    enabled: true,
    provider: 'ollama',
    endpoint,
    transport,
    timers,
    worldId: 'world_alpha',
    onDrop: reason => drops.push(reason),
  });
  t.after(() => {
    presentation.dispose();
    transport.dispose();
  });

  // 1. Valid short line: immediate deterministic reply, validated next-line candidate.
  presentation.beginSession({ sessionId: 'dlg_1', actorId: 'vendor_alpha', worldId: 'world_alpha', revision: 1 });
  const t1 = presentation.llm.suggest({
    ...SAMPLE_BODY,
    playerText: '我是玩家李四',
  }, SAMPLE_PERF);
  assert.deepEqual(t1.immediate, { source: 'deterministic', lineZh: '潮水快涨了。', intent: 'UNKNOWN' });
  const r1 = await t1.candidate;
  assert.deepEqual(r1, { source: 'local', ...VALID_REPLY_OBJ });
  assert.deepEqual(presentation.peekNextLine({ actorId: 'vendor_alpha' }).lineZh, VALID_REPLY_OBJ.lineZh);
  assert.deepEqual(presentation.takeNextLine({ actorId: 'vendor_alpha' }).lineZh, VALID_REPLY_OBJ.lineZh);
  assert.equal(presentation.takeNextLine({ actorId: 'vendor_alpha' }), null);
  assert.equal(timers.size, 0);

  assert.equal(received.length, 1);
  assert.equal(received[0].method, 'POST');
  assert.equal(received[0].url, '/api/generate');
  assert.equal(received[0].headers.referer, undefined);
  assert.equal(received[0].headers.cookie, undefined);
  assert.doesNotMatch(received[0].rawBody, /vendor_alpha|李四/u);

  // 2. HTTP 302 redirect fails closed to deterministic fallback; redirect target is never requested.
  mode = 'redirect';
  const t2 = presentation.llm.suggest(SAMPLE_BODY, SAMPLE_PERF);
  const r2 = await t2.candidate;
  assert.deepEqual(r2, t2.immediate);
  assert.equal(redirectTargetHits, 0);
  assert.equal(presentation.takeNextLine({ actorId: 'vendor_alpha' }), null);
  assert.equal(timers.size, 0);

  // 3. Save switch (restore) aborts in-flight HTTP request and displays zero stale line.
  mode = 'slow';
  const arrived = new Promise(resolve => { slowReqArrived = resolve; });
  const closed = new Promise(resolve => { slowReqClosed = resolve; });
  const t3 = presentation.llm.suggest(SAMPLE_BODY, SAMPLE_PERF);
  await arrived;
  presentation.invalidate('restore');
  const r3 = await t3.candidate;
  assert.deepEqual(r3, t3.immediate);
  await closed;
  assert.equal(presentation.takeNextLine({ actorId: 'vendor_alpha' }), null);
  assert.equal(timers.size, 0);
  assert.ok(drops.includes('restore'));
});

test('real loopback HTTP handles oversize, abrupt disconnect, 500, truncation, slow timeouts, and revocation', async t => {
  let mode = 'oversize';
  let requestCount = 0;
  let onServerArrived = null;
  let onServerClosed = null;
  let serverRes = null;

  const { endpoint } = await startLoopbackServer(t, (req, res) => {
    requestCount += 1;
    serverRes = res;
    req.resume();
    req.on('end', () => {
      if (mode === 'oversize') {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.write(`{"model":"${MODEL}","response":"`);
        res.write('x'.repeat(20000));
        res.end('","done":true,"done_reason":"stop"}');
      } else if (mode === 'drop') {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.write(`{"model":"${MODEL}","response":"{\\"lineZh\\":\\"`);
        req.socket.destroy();
      } else if (mode === 'status500') {
        res.writeHead(500, { 'content-type': 'application/json' });
        res.end('{"error":"boom"}');
      } else if (mode === 'truncated') {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(makeEnvelope({ done_reason: 'length' }));
      } else if (mode === 'stall_before_content') {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.write(`{"model":"${MODEL}","response":"   `);
        onServerArrived?.();
        res.on('close', () => { onServerClosed?.(); });
      } else if (mode === 'stall_after_content') {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.write(`{"model":"${MODEL}","response":"{\\"lineZh\\":\\"嗯`);
        onServerArrived?.();
        res.on('close', () => { onServerClosed?.(); });
      }
    });
  });

  const timers = virtualTimers();
  let firstChunkDelivered = null;
  const wrappedFetch = async (url, init) => {
    const res = await globalThis.fetch(url, init);
    if (!res.body) return res;
    const origGetReader = res.body.getReader.bind(res.body);
    let sawFirst = false;
    res.body.getReader = () => {
      const reader = origGetReader();
      const origRead = reader.read.bind(reader);
      reader.read = async () => {
        const step = await origRead();
        if (!sawFirst && !step.done && step.value?.byteLength > 0) {
          sawFirst = true;
          queueMicrotask(() => firstChunkDelivered?.());
        }
        return step;
      };
      return reader;
    };
    return res;
  };

  let enabled = true;
  const transport = createLocalDialogueTransport({
    fetchImpl: wrappedFetch,
    provider: 'ollama',
    endpoint,
    model: MODEL,
    isEnabled: () => enabled,
  });
  const adapter = new LocalNpcLlmAdapter({
    enabled: true,
    provider: 'ollama',
    endpoint,
    transport,
    timers,
  });
  t.after(() => {
    adapter.dispose();
    transport.dispose();
  });

  for (const nextMode of ['oversize', 'drop', 'status500', 'truncated']) {
    mode = nextMode;
    const before = requestCount;
    const ticket = adapter.suggest(SAMPLE_BODY, SAMPLE_PERF);
    assert.deepEqual(await ticket.candidate, ticket.immediate, `expected fallback for ${nextMode}`);
    assert.equal(requestCount, before + 1, `must not retry for ${nextMode}`);
    assert.equal(timers.size, 0);
  }

  // Stall before valid content (only whitespace inside response): 600 ms first-token timer aborts it.
  {
    mode = 'stall_before_content';
    const arrived = new Promise(resolve => { onServerArrived = resolve; });
    const delivered = new Promise(resolve => { firstChunkDelivered = resolve; });
    const closed = new Promise(resolve => { onServerClosed = resolve; });
    const ticket = adapter.suggest(SAMPLE_BODY, SAMPLE_PERF);
    assert.equal(timers.size, 2);
    await arrived;
    await delivered;
    await flushMicrotasks();
    timers.advance(599);
    assert.equal(timers.size, 2);
    timers.advance(1);
    assert.deepEqual(await ticket.candidate, ticket.immediate);
    await closed;
    assert.equal(timers.size, 0);
  }

  // Stall after valid content starts: 600 ms timer is cleared by onFirstToken; 1400 ms total timer aborts it.
  {
    mode = 'stall_after_content';
    const arrived = new Promise(resolve => { onServerArrived = resolve; });
    const delivered = new Promise(resolve => { firstChunkDelivered = resolve; });
    const closed = new Promise(resolve => { onServerClosed = resolve; });
    const ticket = adapter.suggest(SAMPLE_BODY, SAMPLE_PERF);
    await arrived;
    await delivered;
    await flushMicrotasks();
    assert.equal(timers.size, 1);
    timers.advance(1399);
    assert.equal(timers.size, 1);
    timers.advance(1);
    assert.deepEqual(await ticket.candidate, ticket.immediate);
    await closed;
    assert.equal(timers.size, 0);
  }

  // Combat, online, busy, and high frame times skip HTTP entirely (zero calls, zero timers).
  const countBeforeGates = requestCount;
  for (const perf of [
    { inCombat: true },
    { online: true },
    { busy: true },
    { frameMs: [...Array(28).fill(16), 25, 25] },
  ]) {
    const gated = adapter.suggest(SAMPLE_BODY, perf);
    assert.deepEqual(await gated.candidate, gated.immediate);
  }
  assert.equal(requestCount, countBeforeGates);
  assert.equal(timers.size, 0);

  // Revocation blocks all further HTTP traffic.
  const countBeforeRevoke = requestCount;
  enabled = false;
  const revokedTicket = adapter.suggest(SAMPLE_BODY, SAMPLE_PERF);
  assert.deepEqual(await revokedTicket.candidate, revokedTicket.immediate);
  assert.equal(requestCount, countBeforeRevoke);
  assert.equal(timers.size, 0);
  assert.ok(serverRes);
});
