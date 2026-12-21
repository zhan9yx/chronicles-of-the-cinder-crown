import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  ENVELOPE_MAGIC,
  SUPPORTED_FORMATS,
  detectPiiFindings,
  encodeLegacyEnvelope,
  parseLegacyEnvelope,
  sanitizeSavePayload,
  sha256Hex,
} from '../scripts/export/lib/legacy-envelope.mjs';
import {
  DEFAULT_CORPUS_PATH,
  catalogRelease,
  catalog_release,
  collectSaveVectors,
} from '../scripts/export/collect-save-vectors.mjs';
import { checkSaveCorpus } from '../scripts/engineering/check-save-corpus.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('catalog_release and catalogRelease validate provenance fields and enforce isolation', () => {
  const validSha = sha256Hex('sample-vector');
  const rec = catalog_release('v1.0.0-web', 'Web', 'v1_web_json', validSha, 512, 'utf8', {
    schemaVersion: 1,
    expectedTargetSchemaVersion: 20,
  });
  assert.equal(rec.tag, 'v1.0.0-web');
  assert.equal(rec.platform, 'web');
  assert.equal(rec.format, 'v1_web_json');
  assert.equal(rec.sha256, validSha);
  assert.equal(rec.sizeBytes, 512);
  assert.equal(rec.encoding, 'utf8');
  assert.equal(rec.redacted, true);
  assert.equal(rec.rawOriginalIsolated, true);
  assert.equal(catalogRelease, catalog_release);

  assert.throws(() => catalog_release('v1', 'web', 'unknown_fmt', validSha, 10, 'utf8'));
  assert.throws(() => catalog_release('v1', 'web', 'v1_web_json', 'badsha', 10, 'utf8'));
  assert.throws(() => catalog_release('v1', 'web', 'v1_web_json', validSha, 0, 'utf8'));
});

test('legacy-envelope round-trips all 3 formats with BOM, CRLF, falsy values, and unknown extensions', () => {
  const payload = {
    schemaVersion: 19,
    gold: 0,
    isCursed: false,
    inventory: [],
    equipment: { ring: null },
    coordM: 123.4375,
    extensions: { custom_mod: { preserved: true } },
  };

  for (const fmt of SUPPORTED_FORMATS) {
    const enc = encodeLegacyEnvelope(fmt, payload, {
      schemaVersion: 19,
      encoding: fmt === 'v3_seed_envelope' ? 'base64' : 'utf8',
    });
    assert.equal(enc.ok, true);
    assert.equal(enc.envelope.magic, ENVELOPE_MAGIC[fmt]);

    // Test with UTF-8 BOM and CRLF wrapping
    const withBomCrlf = Buffer.concat([
      Buffer.from([0xef, 0xbb, 0xbf]),
      Buffer.from(`${enc.envelopeJson}\r\n`, 'utf8'),
    ]);
    const parsed = parseLegacyEnvelope(withBomCrlf);
    assert.equal(parsed.ok, true);
    assert.equal(parsed.format, fmt);
    assert.equal(parsed.diagnostics.hadBom, true);
    assert.equal(parsed.diagnostics.hadCrlf, true);
    assert.equal(parsed.diagnostics.unknownExtensionsPreserved, true);
    assert.equal(parsed.payload.gold, 0);
    assert.equal(parsed.payload.isCursed, false);
    assert.deepEqual(parsed.payload.inventory, []);
    assert.equal(parsed.payload.equipment.ring, null);
    assert.equal(parsed.payload.coordM, 123.4375);
  }
});

test('sanitizeSavePayload strips email, tokens, and host paths; unredacted PII is rejected', () => {
  const dirty = {
    schemaVersion: 1,
    playerEmail: 'hero@cinder.example',
    authToken: 'Bearer eyJhbGciOiJIUzI1NiJ9.payload12345.sig1234567890',
    hostPath: '/Users/alice/saves/slot1.json',
    note: 'Contact dev@cinder.example or check /home/alice/secret.txt',
    character: { hp: 100, gold: 50 },
  };

  // Unredacted encode must fail
  const rejected = encodeLegacyEnvelope('v1_web_json', dirty, { schemaVersion: 1 });
  assert.equal(rejected.ok, false);
  assert.equal(rejected.code, 'UNREDACTED_PII');

  // Sanitize preserves gameplay state and removes all PII
  const { sanitized, redactedCount } = sanitizeSavePayload(dirty);
  assert.ok(redactedCount >= 4);
  assert.equal(detectPiiFindings(sanitized).length, 0);
  assert.equal(sanitized.character.hp, 100);
  assert.equal(sanitized.character.gold, 50);
  assert.equal(dirty.playerEmail, 'hero@cinder.example'); // Original not mutated

  const accepted = encodeLegacyEnvelope('v1_web_json', sanitized, { schemaVersion: 1 });
  assert.equal(accepted.ok, true);
  const parsed = parseLegacyEnvelope(accepted.bytes);
  assert.equal(parsed.ok, true);
});

test('parseLegacyEnvelope rejects tampered checksum, truncated payload, unknown magic, and future schema', () => {
  const enc = encodeLegacyEnvelope('v2_compact_json', { schemaVersion: 12, hp: 50 }, { schemaVersion: 12 });
  assert.equal(enc.ok, true);

  // 1. Tampered checksum
  const tampered = { ...enc.envelope, payloadSha256: '0'.repeat(64) };
  const rTamper = parseLegacyEnvelope(tampered);
  assert.equal(rTamper.ok, false);
  assert.equal(rTamper.code, 'CHECKSUM_MISMATCH');

  // 2. Truncated payload
  const rTrunc = parseLegacyEnvelope(enc.envelopeJson.slice(0, 24));
  assert.equal(rTrunc.ok, false);

  // 3. Unknown magic
  const badMagic = { ...enc.envelope, magic: 'NOPE9' };
  const rMagic = parseLegacyEnvelope(badMagic);
  assert.equal(rMagic.ok, false);
  assert.equal(rMagic.code, 'UNKNOWN_MAGIC');

  // 4. Future schema version > 20
  const futureEnv = { ...enc.envelope, schemaVersion: 99 };
  const rFuture = parseLegacyEnvelope(futureEnv);
  assert.equal(rFuture.ok, false);
  assert.equal(rFuture.code, 'INVALID_SCHEMA_VERSION');

  // 5. Oversized input rejected
  const rBig = parseLegacyEnvelope(enc.bytes, { maxBytes: 16 });
  assert.equal(rBig.ok, false);
  assert.equal(rBig.code, 'OVERSIZED_ENVELOPE');
});

test('410b.json corpus passes checkSaveCorpus and CLI rejects tampered corpus with non-zero exit', () => {
  assert.ok(fs.existsSync(DEFAULT_CORPUS_PATH), 'rust/seed_core/fixtures/native/410b.json must exist');
  const res = checkSaveCorpus(DEFAULT_CORPUS_PATH);
  assert.equal(res.ok, true, `Corpus errors: ${res.errors.join('; ')}`);
  assert.equal(res.checkedCount, 3);
  assert.deepEqual(res.coveredFormats.sort(), [...SUPPORTED_FORMATS].sort());

  // Tamper a temporary copy and confirm check-save-corpus.mjs exits non-zero
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-410b-'));
  try {
    const tmpPath = path.join(tmpDir, 'tampered_410b.json');
    const { corpus } = collectSaveVectors({ write: false });
    corpus.vectors[0].sha256 = 'f'.repeat(64);
    fs.writeFileSync(tmpPath, JSON.stringify(corpus, null, 2), 'utf8');

    const checkerCli = path.join(REPO_ROOT, 'scripts/engineering/check-save-corpus.mjs');
    let exitCode = 0;
    try {
      execFileSync(process.execPath, [checkerCli, '--corpus', tmpPath], { stdio: 'pipe' });
    } catch (err) {
      exitCode = err.status || 1;
    }
    assert.notEqual(exitCode, 0, 'Tampered corpus must exit non-zero');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
