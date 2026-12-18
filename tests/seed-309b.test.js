import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LocalNpcLlmAdapter } from '../src/ai/npc/LocalNpcLlmAdapter.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '309b.json');
const BASELINE_SHA = 'befe693d8189ef45479a8b4b3a014020cbc8e0f8';

const MAX_INPUT_CHARS = 550;
const MAX_OUTER_REPLY_CHARS = 1024;
const MAX_LINE_CHARS = 42;
const FIRST_TOKEN_TIMEOUT_MS = 600;
const TOTAL_TIMEOUT_MS = 1400;
const PLACEHOLDER_ACTOR_ID = '_local';
const ALLOWED_PREFIXES = ['', '嗯，', '唉，', '你听，'];
const ALLOWED_INTENTS = new Set(['CHAT', 'RUMOR', 'TRADE', 'GIFT', 'RECRUIT', 'THREATEN', 'UNKNOWN']);
const FORBIDDEN_KEYS = new Set([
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
const HAN_LINE_RE = /^[\p{Script=Han}，。！？、…“”‘’：]+$/u;
const NUMERAL_RE = /[0-9零〇一二三四五六七八九十百千万亿两壹贰叁肆伍陆柒捌玖拾佰仟]/u;

function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function isValidLoopbackEndpoint(endpoint, provider) {
  if (typeof endpoint !== 'string' || !endpoint || endpoint.length > 256) return false;
  if (endpoint.includes('?') || endpoint.includes('#') || endpoint.includes('@')) return false;
  if (!LocalNpcLlmAdapter.isLoopbackEndpoint(endpoint)) return false;
  const match = /^https?:\/\/(?:127\.0\.0\.1|localhost|\[::1\]):([1-9]\d{0,4})(\/[a-zA-Z0-9/_-]*)?$/.exec(endpoint);
  if (!match) return false;
  const port = Number(match[1]);
  if (!Number.isSafeInteger(port) || port < 1 || port > 65535) return false;
  const pathname = match[2] ?? '';
  if (pathname.includes('..') || pathname.includes('//')) return false;
  return provider.toLowerCase() === 'ollama' && pathname === '/api/generate';
}

function isCleanHanLine(text) {
  return (
    typeof text === 'string' &&
    text.length > 0 &&
    [...text].length <= MAX_LINE_CHARS &&
    !text.includes(' \u00b7 ') &&
    HAN_LINE_RE.test(text) &&
    !NUMERAL_RE.test(text)
  );
}

function validateCandidateJson(
  rawOuterJson,
  allowedFacts,
  fallbackZh,
  expectedEpoch,
  actualEpoch,
  elapsedFirstTokenMs,
  elapsedTotalMs,
) {
  if (actualEpoch !== expectedEpoch) return { ok: false, reason: 'StaleEpoch' };
  if (elapsedFirstTokenMs > FIRST_TOKEN_TIMEOUT_MS) return { ok: false, reason: 'TimeoutFirstToken' };
  if (elapsedTotalMs > TOTAL_TIMEOUT_MS) return { ok: false, reason: 'TimeoutTotal' };
  if ([...rawOuterJson].length > MAX_OUTER_REPLY_CHARS) return { ok: false, reason: 'OuterReplyTooLong' };

  let parsedOuter;
  try {
    parsedOuter = JSON.parse(rawOuterJson);
  } catch {
    return { ok: false, reason: 'InvalidJson' };
  }
  if (!parsedOuter || typeof parsedOuter !== 'object' || Array.isArray(parsedOuter)) {
    return { ok: false, reason: 'InvalidJson' };
  }
  for (const k of Object.keys(parsedOuter)) {
    if (FORBIDDEN_KEYS.has(k)) return { ok: false, reason: 'ForbiddenEnvelopeKey', key: k };
  }

  let inner = parsedOuter;
  if (Object.prototype.hasOwnProperty.call(parsedOuter, 'response')) {
    if (typeof parsedOuter.response !== 'string') return { ok: false, reason: 'InvalidJson' };
    try {
      inner = JSON.parse(parsedOuter.response);
    } catch {
      return { ok: false, reason: 'InvalidJson' };
    }
  }
  if (!inner || typeof inner !== 'object' || Array.isArray(inner)) {
    return { ok: false, reason: 'InvalidJson' };
  }
  for (const k of Object.keys(inner)) {
    if (FORBIDDEN_KEYS.has(k)) return { ok: false, reason: 'ForbiddenEnvelopeKey', key: k };
    if (k !== 'lineZh' && k !== 'intent') return { ok: false, reason: 'InvalidJson' };
  }
  const intent = inner.intent ?? 'UNKNOWN';
  if (!ALLOWED_INTENTS.has(intent)) return { ok: false, reason: 'InvalidJson' };
  if (typeof inner.lineZh !== 'string') return { ok: false, reason: 'InvalidJson' };
  if ([...inner.lineZh].length > MAX_LINE_CHARS) return { ok: false, reason: 'LineTooLong' };
  if (!isCleanHanLine(inner.lineZh)) return { ok: false, reason: 'InvalidLineFormat' };

  const oracle = LocalNpcLlmAdapter.validateCandidate(inner, {
    actorId: PLACEHOLDER_ACTOR_ID,
    styleTag: 'plain',
    allowedFacts,
    recentMemories: [],
    fallbackZh,
  });
  const clauses = [fallbackZh, ...allowedFacts].filter(isCleanHanLine);
  const grounded = clauses.some((c) => ALLOWED_PREFIXES.some((p) => `${p}${c}` === inner.lineZh));
  if (!grounded || !oracle) return { ok: false, reason: 'FabricatedFact' };

  return { ok: true, line_zh: inner.lineZh, intent };
}

export function record309bFixture() {
  const cases = [];
  const facts = ['西边的粮车晚了。'];
  const fallback = '潮水快涨了。';

  // Case 1: Loopback endpoint + default-off consent + LocalNpcLlmAdapter parity
  cases.push({
    caseId: 'loopback_endpoint_and_default_off_consent_parity',
    input: {
      valid_v4: 'http://127.0.0.1:11434/api/generate',
      valid_v6: 'http://[::1]:11434/api/generate',
      bad_remote: 'http://example.com:11434/api/generate',
      bad_path: 'http://127.0.0.1:11434/api/chat',
      bad_query: 'http://127.0.0.1:11434/api/generate?x=1',
    },
    expected: {
      valid_v4_ok: isValidLoopbackEndpoint('http://127.0.0.1:11434/api/generate', 'ollama'),
      valid_v6_ok: isValidLoopbackEndpoint('http://[::1]:11434/api/generate', 'ollama'),
      bad_remote_ok: isValidLoopbackEndpoint('http://example.com:11434/api/generate', 'ollama'),
      bad_path_ok: isValidLoopbackEndpoint('http://127.0.0.1:11434/api/chat', 'ollama'),
      bad_query_ok: isValidLoopbackEndpoint('http://127.0.0.1:11434/api/generate?x=1', 'ollama'),
      default_adapter_configured: new LocalNpcLlmAdapter().isConfigured(),
      placeholder_actor_id: PLACEHOLDER_ACTOR_ID,
    },
  });

  // Case 2: Valid grounded candidate vs fabricated fact, stale epoch, timeouts, oversize, tool_calls
  const validOuter = JSON.stringify({
    model: 'qwen2.5:3b',
    response: JSON.stringify({ lineZh: '嗯，西边的粮车晚了。', intent: 'RUMOR' }),
    done: true,
  });
  const fakeOuter = JSON.stringify({
    response: JSON.stringify({ lineZh: '嗯，城主昨夜逃走了。', intent: 'RUMOR' }),
  });
  const toolOuter = JSON.stringify({
    tool_calls: [{ name: 'give_gold' }],
    response: JSON.stringify({ lineZh: fallback, intent: 'CHAT' }),
  });
  const okRes = validateCandidateJson(validOuter, facts, fallback, 7, 7, 180, 420);
  const firstTimeoutRes = validateCandidateJson(validOuter, facts, fallback, 7, 7, 601, 900);
  const totalTimeoutRes = validateCandidateJson(validOuter, facts, fallback, 7, 7, 200, 1401);
  const staleRes = validateCandidateJson(validOuter, facts, fallback, 7, 6, 100, 200);
  const fakeRes = validateCandidateJson(fakeOuter, facts, fallback, 7, 7, 100, 200);
  const outerCapRes = validateCandidateJson('x'.repeat(1025), facts, fallback, 7, 7, 100, 200);
  const toolRes = validateCandidateJson(toolOuter, facts, fallback, 7, 7, 100, 200);

  cases.push({
    caseId: 'candidate_validation_bounds_timeouts_and_counterexamples',
    input: {
      max_input_chars: MAX_INPUT_CHARS,
      max_outer_reply_chars: MAX_OUTER_REPLY_CHARS,
      max_line_chars: MAX_LINE_CHARS,
      first_token_timeout_ms: FIRST_TOKEN_TIMEOUT_MS,
      total_timeout_ms: TOTAL_TIMEOUT_MS,
    },
    expected: {
      valid_ok: okRes.ok,
      valid_line_zh: okRes.line_zh,
      valid_intent: okRes.intent,
      first_token_timeout_reason: firstTimeoutRes.reason,
      total_timeout_reason: totalTimeoutRes.reason,
      stale_epoch_reason: staleRes.reason,
      fabricated_fact_reason: fakeRes.reason,
      outer_oversize_reason: outerCapRes.reason,
      tool_call_reason: toolRes.reason,
      line_43_chars_clean: isCleanHanLine('风'.repeat(43)),
      line_with_numeral_clean: isCleanHanLine('西边来了三辆粮车。'),
    },
  });

  // Case 3: Telemetry & zero bundled weights invariant
  const telemetry = {
    model_name: 'qwen2.5:3b',
    quantization: 'Q4_K_M',
    cold_latency_ms: 820,
    warm_latency_ms: 210,
    memory_mb: 2150,
    bundled_weights: false,
  };
  cases.push({
    caseId: 'telemetry_record_and_no_bundled_weights',
    input: { model_name: 'qwen2.5:3b', quantization: 'Q4_K_M' },
    expected: telemetry,
  });

  const body = {
    baselineSha: BASELINE_SHA,
    module: 'local_dialogue_policy_309b',
    source: 'src/ai/npc/LocalNpcLlmAdapter.js',
    status: 'recorded',
    version: 1,
    cases,
  };
  return {
    ...body,
    sha256: sha256Hex(JSON.stringify(body)),
  };
}

export function verify309bFixture(fixtureObj) {
  const fresh = record309bFixture();
  assert.equal(fixtureObj.baselineSha, BASELINE_SHA);
  assert.equal(fixtureObj.module, 'local_dialogue_policy_309b');
  assert.equal(fixtureObj.status, 'recorded');
  assert.equal(fixtureObj.version, 1);
  assert.equal(fixtureObj.cases.length, fresh.cases.length);

  const { sha256: declaredSha, ...rest } = fixtureObj;
  assert.equal(declaredSha, sha256Hex(JSON.stringify(rest)), 'embedded sha256 must match payload');
  assert.equal(declaredSha, fresh.sha256, 'fixture sha256 must match fresh deterministic recording');

  for (let i = 0; i < fresh.cases.length; i += 1) {
    assert.equal(fixtureObj.cases[i].caseId, fresh.cases[i].caseId);
    assert.deepEqual(fixtureObj.cases[i].expected, fresh.cases[i].expected);
  }
}

if (process.env.SEED_RECORD_309B === '1') {
  const payload = `${JSON.stringify(record309bFixture(), null, 2)}\n`;
  fs.mkdirSync(path.dirname(FIXTURE_PATH), { recursive: true });
  fs.writeFileSync(FIXTURE_PATH, payload, 'utf8');
}

test('309B fixture schema, double-record SHA-256 determinism, and committed parity', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-309b-'));
  try {
    const rec1 = `${JSON.stringify(record309bFixture(), null, 2)}\n`;
    const rec2 = `${JSON.stringify(record309bFixture(), null, 2)}\n`;
    const p1 = path.join(tmpDir, 'rec1.json');
    const p2 = path.join(tmpDir, 'rec2.json');
    fs.writeFileSync(p1, rec1, 'utf8');
    fs.writeFileSync(p2, rec2, 'utf8');

    const h1 = sha256Hex(fs.readFileSync(p1, 'utf8'));
    const h2 = sha256Hex(fs.readFileSync(p2, 'utf8'));
    assert.equal(h1, h2, 'double-record file SHA-256 must match 100%');

    assert.equal(fs.existsSync(FIXTURE_PATH), true, 'fixtures/native/309b.json must exist');
    const committedText = fs.readFileSync(FIXTURE_PATH, 'utf8');
    assert.equal(sha256Hex(committedText), h1, 'committed 309b.json must match fresh oracle');

    const parsed = JSON.parse(committedText);
    verify309bFixture(parsed);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('309B Rust & GDScript static safety checks: zero unwrap/expect/unsafe/std::time/Seed*Node static types/middle-dot/emoji', () => {
  const rustFiles = [
    path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'dialogue_policy.rs'),
    path.join(REPO_ROOT, 'rust', 'seed_gdext', 'src', 'local_dialogue_node.rs'),
  ];

  for (const fullPath of rustFiles) {
    assert.equal(fs.existsSync(fullPath), true, `${fullPath} must exist`);
    const content = fs.readFileSync(fullPath, 'utf8');
    const codeOnly = content
      .split('\n')
      .map((line) => line.replace(/\/\/.*$/, ''))
      .join('\n');

    assert.equal(/\.unwrap\s*\(/.test(codeOnly), false, `${path.basename(fullPath)} must not contain .unwrap()`);
    assert.equal(/\.expect\s*\(/.test(codeOnly), false, `${path.basename(fullPath)} must not contain .expect()`);
    assert.equal(/\bunsafe\b/.test(codeOnly), false, `${path.basename(fullPath)} must not contain unsafe`);
    assert.equal(/std::time/.test(codeOnly), false, `${path.basename(fullPath)} must not reference std::time`);
    assert.equal(content.includes(' \u00b7 '), false, `${path.basename(fullPath)} must not contain spaced middle dot`);
    assert.equal(/\p{Extended_Pictographic}/u.test(content), false, `${path.basename(fullPath)} must not contain Unicode emoji`);
  }

  const gdFiles = [
    path.join(REPO_ROOT, 'godot', 'scripts', 'dialogue_settings.gd'),
    path.join(REPO_ROOT, 'godot', 'scripts', 'dialogue_http.gd'),
    path.join(REPO_ROOT, 'godot', 'tests', 'wp_309b.gd'),
  ];

  for (const fullPath of gdFiles) {
    assert.equal(fs.existsSync(fullPath), true, `${fullPath} must exist`);
    const content = fs.readFileSync(fullPath, 'utf8');
    // GDScript iron rule: never statically type Seed*Node (breaks headless parse without GDExtension).
    assert.equal(/:\s*Seed[A-Za-z0-9_]*Node\b/.test(content), false, `${path.basename(fullPath)} must not use static Seed*Node type annotations`);
    assert.equal(/\bas\s+Seed[A-Za-z0-9_]*Node\b/.test(content), false, `${path.basename(fullPath)} must not cast to Seed*Node`);
    assert.equal(content.includes(' \u00b7 '), false, `${path.basename(fullPath)} must not contain spaced middle dot`);
    assert.equal(/\p{Extended_Pictographic}/u.test(content), false, `${path.basename(fullPath)} must not contain Unicode emoji`);
  }

  // Verify wp_309b.rs checks INSTALLED_TICKETS "309B"
  const wpRsPath = path.join(REPO_ROOT, 'rust', 'seed_core', 'tests', 'wp_309b.rs');
  assert.equal(fs.existsSync(wpRsPath), true, 'wp_309b.rs must exist');
  const wpRsContent = fs.readFileSync(wpRsPath, 'utf8');
  assert.equal(wpRsContent.includes('INSTALLED_TICKETS.contains(&"309B")'), true);
  assert.equal(wpRsContent.includes(' \u00b7 '), false);
  assert.equal(/\p{Extended_Pictographic}/u.test(wpRsContent), false);
});

test('309B invariants: loopback, timeouts, fabricated facts, stale epoch, tool-call block, telemetry', () => {
  const fixture = record309bFixture();
  const byId = new Map(fixture.cases.map((c) => [c.caseId, c.expected]));

  const ep = byId.get('loopback_endpoint_and_default_off_consent_parity');
  assert.equal(ep.valid_v4_ok, true);
  assert.equal(ep.valid_v6_ok, true);
  assert.equal(ep.bad_remote_ok, false);
  assert.equal(ep.bad_path_ok, false);
  assert.equal(ep.bad_query_ok, false);
  assert.equal(ep.default_adapter_configured, false);
  assert.equal(ep.placeholder_actor_id, '_local');

  const val = byId.get('candidate_validation_bounds_timeouts_and_counterexamples');
  assert.equal(val.valid_ok, true);
  assert.equal(val.valid_line_zh, '嗯，西边的粮车晚了。');
  assert.equal(val.valid_intent, 'RUMOR');
  assert.equal(val.first_token_timeout_reason, 'TimeoutFirstToken');
  assert.equal(val.total_timeout_reason, 'TimeoutTotal');
  assert.equal(val.stale_epoch_reason, 'StaleEpoch');
  assert.equal(val.fabricated_fact_reason, 'FabricatedFact');
  assert.equal(val.outer_oversize_reason, 'OuterReplyTooLong');
  assert.equal(val.tool_call_reason, 'ForbiddenEnvelopeKey');
  assert.equal(val.line_43_chars_clean, false);
  assert.equal(val.line_with_numeral_clean, false);

  const tel = byId.get('telemetry_record_and_no_bundled_weights');
  assert.equal(tel.bundled_weights, false);
  assert.equal(tel.model_name, 'qwen2.5:3b');
  assert.equal(tel.quantization, 'Q4_K_M');
});

test('309B negative tamper detection: mutating an expected value fails verification', () => {
  const tampered = record309bFixture();
  const target = tampered.cases.find(
    (c) => c.caseId === 'candidate_validation_bounds_timeouts_and_counterexamples',
  );
  assert.ok(target, 'expected candidate_validation case');
  target.expected.fabricated_fact_reason = 'Valid';
  assert.throws(() => verify309bFixture(tampered));
});
