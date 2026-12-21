#!/usr/bin/env node
/**
 * Ticket 410B: Save Corpus Integrity & Zero-PII Auditor.
 * Validates rust/seed_core/fixtures/native/410b.json (or a custom corpus path):
 * checks corpus SHA-256, per-vector SHA-256 and byte size, envelope decode,
 * deterministic round-trip encoding, zero PII leakage, and raw-original isolation.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  SUPPORTED_FORMATS,
  canonicalJsonStringify,
  detectPiiFindings,
  encodeLegacyEnvelope,
  parseLegacyEnvelope,
  sha256Hex,
} from '../export/lib/legacy-envelope.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const DEFAULT_CORPUS_PATH = path.join(REPO_ROOT, 'rust/seed_core/fixtures/native/410b.json');

export function checkSaveCorpus(corpusOrPath = DEFAULT_CORPUS_PATH) {
  const errors = [];
  let corpus = null;

  if (typeof corpusOrPath === 'string') {
    if (!fs.existsSync(corpusOrPath)) {
      return { ok: false, errors: [`Corpus file not found: ${corpusOrPath}`], checkedCount: 0 };
    }
    try {
      corpus = JSON.parse(fs.readFileSync(corpusOrPath, 'utf8'));
    } catch (err) {
      return { ok: false, errors: [`Failed to parse corpus JSON: ${err.message}`], checkedCount: 0 };
    }
  } else if (corpusOrPath && typeof corpusOrPath === 'object') {
    corpus = corpusOrPath;
  } else {
    return { ok: false, errors: ['Invalid corpus input'], checkedCount: 0 };
  }

  if (corpus.ticket !== '410B') {
    errors.push(`Expected ticket "410B", got ${String(corpus.ticket)}`);
  }
  if (corpus.rawOriginalsIsolated !== true) {
    errors.push('Corpus rawOriginalsIsolated must be true');
  }

  // Verify corpus-level SHA-256
  const { sha256: declaredCorpusSha, ...withoutHash } = corpus;
  const computedCorpusSha = sha256Hex(canonicalJsonStringify(withoutHash));
  if (declaredCorpusSha !== computedCorpusSha) {
    errors.push(`Corpus sha256 mismatch: expected ${String(declaredCorpusSha)}, got ${computedCorpusSha}`);
  }

  const vectors = Array.isArray(corpus.vectors) ? corpus.vectors : [];
  if (vectors.length === 0) {
    errors.push('Corpus must contain at least one save vector');
  }

  const seenFormats = new Set();
  for (let i = 0; i < vectors.length; i += 1) {
    const v = vectors[i];
    const label = v?.vectorId || `vector[${i}]`;

    if (v?.redacted !== true) {
      errors.push(`${label}: redacted flag must be true`);
    }
    if (v?.rawOriginalIsolated !== true) {
      errors.push(`${label}: rawOriginalIsolated must be true`);
    }
    if (!SUPPORTED_FORMATS.includes(v?.format)) {
      errors.push(`${label}: unsupported format "${String(v?.format)}"`);
      continue;
    }
    seenFormats.add(v.format);

    if (typeof v.envelopeJson !== 'string' || v.envelopeJson.length === 0) {
      errors.push(`${label}: missing envelopeJson`);
      continue;
    }

    const envBytes = Buffer.from(v.envelopeJson, 'utf8');
    if (envBytes.byteLength !== v.sizeBytes) {
      errors.push(`${label}: sizeBytes mismatch (declared ${v.sizeBytes}, actual ${envBytes.byteLength})`);
    }
    const envSha = sha256Hex(envBytes);
    if (envSha !== v.sha256) {
      errors.push(`${label}: sha256 mismatch (declared ${v.sha256}, actual ${envSha})`);
    }

    const parsed = parseLegacyEnvelope(envBytes);
    if (!parsed.ok) {
      errors.push(`${label}: parseLegacyEnvelope failed (${parsed.code}: ${parsed.error})`);
      continue;
    }

    // Round-trip determinism check
    const reencoded = encodeLegacyEnvelope(parsed.format, parsed.payload, {
      encoding: parsed.encoding,
      schemaVersion: parsed.schemaVersion,
      autoSanitize: false,
    });
    if (!reencoded.ok) {
      errors.push(`${label}: round-trip encode failed (${reencoded.code}: ${reencoded.error})`);
    } else if (reencoded.sha256 !== v.sha256 || reencoded.sizeBytes !== v.sizeBytes) {
      errors.push(`${label}: round-trip determinism mismatch`);
    }

    // Zero PII across vector metadata and decoded payload
    const piiMeta = detectPiiFindings(v);
    if (piiMeta.length > 0) {
      errors.push(`${label}: PII leakage detected at ${piiMeta[0].path} (${piiMeta[0].kind})`);
    }
    const piiPayload = detectPiiFindings(parsed.payload);
    if (piiPayload.length > 0) {
      errors.push(`${label}: payload PII leakage detected at ${piiPayload[0].path} (${piiPayload[0].kind})`);
    }
  }

  for (const fmt of SUPPORTED_FORMATS) {
    if (!seenFormats.has(fmt)) {
      errors.push(`Corpus missing required format coverage: ${fmt}`);
    }
  }

  return {
    ok: errors.length === 0,
    checkedCount: vectors.length,
    coveredFormats: [...seenFormats],
    errors,
  };
}

function parseCliArgs(argv) {
  let corpusPath = DEFAULT_CORPUS_PATH;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--corpus' && i + 1 < argv.length) {
      corpusPath = path.resolve(argv[i + 1]);
      i += 1;
    }
  }
  return { corpusPath };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const { corpusPath } = parseCliArgs(process.argv.slice(2));
  const res = checkSaveCorpus(corpusPath);
  console.log(JSON.stringify(res));
  if (!res.ok) {
    process.exit(1);
  }
}
