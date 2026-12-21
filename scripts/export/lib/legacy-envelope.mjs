/**
 * Ticket 410B: Pure Node ESM legacy save envelope parser, serializer, and PII redactor.
 * Supports v1_web_json, v2_compact_json, and v3_seed_envelope with deterministic
 * canonical JSON hashing, SHA-256 verification, and zero-PII enforcement.
 */

import crypto from 'node:crypto';

export const SUPPORTED_FORMATS = Object.freeze([
  'v1_web_json',
  'v2_compact_json',
  'v3_seed_envelope',
]);

export const ENVELOPE_MAGIC = Object.freeze({
  v1_web_json: 'CCSV1',
  v2_compact_json: 'CCSV2',
  v3_seed_envelope: 'SEED3',
});

export const SUPPORTED_ENCODINGS = Object.freeze(['utf8', 'base64']);
export const MIN_SAVE_SCHEMA_VERSION = 1;
export const MAX_SAVE_SCHEMA_VERSION = 20;
export const MAX_ENVELOPE_BYTES = 16 * 1024 * 1024;

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const HOST_PATH_RE = /(?:file:\/\/\/[^\s"']+|(?:\/Users\/|\/home\/|\/working_dir\/|[A-Za-z]:\\Users\\)[^\s"']+)/g;
const TOKEN_VALUE_RE = /\b(?:Bearer\s+[A-Za-z0-9._\-]{8,}|ghp_[A-Za-z0-9]{16,}|sk-[A-Za-z0-9]{12,}|eyJ[A-Za-z0-9_\-]{10,}\.[A-Za-z0-9_\-]{10,}\.[A-Za-z0-9_\-]{10,})\b/g;
const SENSITIVE_KEY_RE = /^(?:email|useremail|playermail|token|authtoken|accesstoken|refreshtoken|sessiontoken|password|passwd|secret|apikey|authticket|steamtoken|hostpath|localpath|filepath)$/i;

export function canonicalJsonStringify(value) {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJsonStringify(item)).join(',')}]`;
  }
  const keys = Object.keys(value).sort();
  const pairs = [];
  for (const key of keys) {
    if (value[key] === undefined) continue;
    pairs.push(`${JSON.stringify(key)}:${canonicalJsonStringify(value[key])}`);
  }
  return `{${pairs.join(',')}}`;
}

export function sha256Hex(input) {
  const buf = Buffer.isBuffer(input)
    ? input
    : input instanceof Uint8Array
      ? Buffer.from(input)
      : Buffer.from(String(input), 'utf8');
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function isRedactedPlaceholder(str) {
  return (
    str === '[REDACTED_EMAIL]' ||
    str === '[REDACTED_TOKEN]' ||
    str === '[REDACTED_PATH]' ||
    str === '[REDACTED_SECRET]'
  );
}

export function detectPiiFindings(value, pathPrefix = '$') {
  const findings = [];

  function walk(node, curPath) {
    if (typeof node === 'string') {
      if (isRedactedPlaceholder(node)) return;
      EMAIL_RE.lastIndex = 0;
      if (EMAIL_RE.test(node)) {
        findings.push({ path: curPath, kind: 'email' });
      }
      HOST_PATH_RE.lastIndex = 0;
      if (HOST_PATH_RE.test(node)) {
        findings.push({ path: curPath, kind: 'host_path' });
      }
      TOKEN_VALUE_RE.lastIndex = 0;
      if (TOKEN_VALUE_RE.test(node)) {
        findings.push({ path: curPath, kind: 'auth_token' });
      }
      return;
    }
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i += 1) {
        walk(node[i], `${curPath}[${i}]`);
      }
      return;
    }
    if (node && typeof node === 'object') {
      for (const key of Object.keys(node)) {
        const nextPath = `${curPath}.${key}`;
        const val = node[key];
        if (SENSITIVE_KEY_RE.test(key) && typeof val === 'string' && val.length > 0 && !isRedactedPlaceholder(val)) {
          findings.push({ path: nextPath, kind: 'sensitive_key' });
        }
        walk(val, nextPath);
      }
    }
  }

  walk(value, pathPrefix);
  return findings;
}

export function sanitizeSavePayload(payload) {
  const redactions = [];

  function cloneAndRedact(node, curPath, parentKey = '') {
    if (typeof node === 'string') {
      if (isRedactedPlaceholder(node)) return node;
      if (parentKey && SENSITIVE_KEY_RE.test(parentKey) && node.length > 0) {
        const replacement = /mail/i.test(parentKey)
          ? '[REDACTED_EMAIL]'
          : /path/i.test(parentKey)
            ? '[REDACTED_PATH]'
            : '[REDACTED_TOKEN]';
        redactions.push({ path: curPath, kind: 'sensitive_key', replacement });
        return replacement;
      }
      let out = node;
      EMAIL_RE.lastIndex = 0;
      if (EMAIL_RE.test(out)) {
        out = out.replace(EMAIL_RE, '[REDACTED_EMAIL]');
        redactions.push({ path: curPath, kind: 'email', replacement: '[REDACTED_EMAIL]' });
      }
      HOST_PATH_RE.lastIndex = 0;
      if (HOST_PATH_RE.test(out)) {
        out = out.replace(HOST_PATH_RE, '[REDACTED_PATH]');
        redactions.push({ path: curPath, kind: 'host_path', replacement: '[REDACTED_PATH]' });
      }
      TOKEN_VALUE_RE.lastIndex = 0;
      if (TOKEN_VALUE_RE.test(out)) {
        out = out.replace(TOKEN_VALUE_RE, '[REDACTED_TOKEN]');
        redactions.push({ path: curPath, kind: 'auth_token', replacement: '[REDACTED_TOKEN]' });
      }
      return out;
    }
    if (Array.isArray(node)) {
      return node.map((item, idx) => cloneAndRedact(item, `${curPath}[${idx}]`, ''));
    }
    if (node && typeof node === 'object') {
      const result = {};
      for (const key of Object.keys(node)) {
        result[key] = cloneAndRedact(node[key], `${curPath}.${key}`, key);
      }
      return result;
    }
    return node;
  }

  const sanitized = cloneAndRedact(payload, '$', '');
  return {
    sanitized,
    redactedCount: redactions.length,
    redactions,
  };
}

export function encodeLegacyEnvelope(format, payload, options = {}) {
  if (!SUPPORTED_FORMATS.includes(format)) {
    return {
      ok: false,
      code: 'UNSUPPORTED_FORMAT',
      error: `Unsupported legacy format: ${String(format)}`,
    };
  }
  const encoding = options.encoding || (format === 'v3_seed_envelope' ? 'base64' : 'utf8');
  if (!SUPPORTED_ENCODINGS.includes(encoding)) {
    return {
      ok: false,
      code: 'UNSUPPORTED_ENCODING',
      error: `Unsupported encoding: ${String(encoding)}`,
    };
  }
  const schemaVersion = Number(options.schemaVersion ?? payload?.schemaVersion ?? 1);
  if (
    !Number.isInteger(schemaVersion) ||
    schemaVersion < MIN_SAVE_SCHEMA_VERSION ||
    schemaVersion > MAX_SAVE_SCHEMA_VERSION
  ) {
    return {
      ok: false,
      code: 'INVALID_SCHEMA_VERSION',
      error: `Schema version must be an integer in [${MIN_SAVE_SCHEMA_VERSION}, ${MAX_SAVE_SCHEMA_VERSION}]`,
    };
  }

  let effectivePayload = payload;
  let redactionInfo = { redactedCount: 0, redactions: [] };
  if (options.autoSanitize === true) {
    const res = sanitizeSavePayload(payload);
    effectivePayload = res.sanitized;
    redactionInfo = { redactedCount: res.redactedCount, redactions: res.redactions };
  } else {
    const pii = detectPiiFindings(payload);
    if (pii.length > 0) {
      return {
        ok: false,
        code: 'UNREDACTED_PII',
        error: `Unredacted PII detected at ${pii[0].path} (${pii[0].kind})`,
        findings: pii,
      };
    }
  }

  const canonicalPayloadStr = canonicalJsonStringify(effectivePayload);
  const payloadBytes = Buffer.from(canonicalPayloadStr, 'utf8');
  const payloadSha256 = sha256Hex(payloadBytes);
  const payloadEncoded = encoding === 'base64' ? payloadBytes.toString('base64') : canonicalPayloadStr;

  const envelope = {
    magic: ENVELOPE_MAGIC[format],
    format,
    schemaVersion,
    encoding,
    payloadSizeBytes: payloadBytes.byteLength,
    payloadSha256,
    redacted: true,
    payloadEncoded,
  };

  const envelopeStr = canonicalJsonStringify(envelope);
  const bytes = Buffer.from(envelopeStr, 'utf8');
  if (bytes.byteLength > MAX_ENVELOPE_BYTES) {
    return {
      ok: false,
      code: 'OVERSIZED_ENVELOPE',
      error: `Envelope size ${bytes.byteLength} exceeds MAX_ENVELOPE_BYTES (${MAX_ENVELOPE_BYTES})`,
    };
  }

  return {
    ok: true,
    envelope,
    envelopeJson: envelopeStr,
    bytes,
    sha256: sha256Hex(bytes),
    sizeBytes: bytes.byteLength,
    redactionInfo,
  };
}

export function parseLegacyEnvelope(rawInput, options = {}) {
  const maxBytes = Number(options.maxBytes || MAX_ENVELOPE_BYTES);
  let envelopeObj = null;
  let hadBom = false;
  let hadCrlf = false;
  let totalBytes = 0;

  if (Buffer.isBuffer(rawInput) || rawInput instanceof Uint8Array) {
    const buf = Buffer.isBuffer(rawInput) ? rawInput : Buffer.from(rawInput);
    totalBytes = buf.byteLength;
    if (totalBytes === 0) {
      return { ok: false, code: 'TRUNCATED_PAYLOAD', error: 'Empty envelope buffer' };
    }
    if (totalBytes > maxBytes) {
      return { ok: false, code: 'OVERSIZED_ENVELOPE', error: `Envelope exceeds ${maxBytes} bytes` };
    }
    let text = buf.toString('utf8');
    if (text.charCodeAt(0) === 0xfeff) {
      hadBom = true;
      text = text.slice(1);
    }
    if (text.includes('\r\n')) {
      hadCrlf = true;
    }
    const trimmed = text.trim();
    try {
      envelopeObj = JSON.parse(trimmed);
    } catch (err) {
      return { ok: false, code: 'TRUNCATED_OR_INVALID_JSON', error: `Invalid envelope JSON: ${err.message}` };
    }
  } else if (typeof rawInput === 'string') {
    totalBytes = Buffer.byteLength(rawInput, 'utf8');
    if (totalBytes === 0) {
      return { ok: false, code: 'TRUNCATED_PAYLOAD', error: 'Empty envelope string' };
    }
    if (totalBytes > maxBytes) {
      return { ok: false, code: 'OVERSIZED_ENVELOPE', error: `Envelope exceeds ${maxBytes} bytes` };
    }
    let text = rawInput;
    if (text.charCodeAt(0) === 0xfeff) {
      hadBom = true;
      text = text.slice(1);
    }
    if (text.includes('\r\n')) {
      hadCrlf = true;
    }
    try {
      envelopeObj = JSON.parse(text.trim());
    } catch (err) {
      return { ok: false, code: 'TRUNCATED_OR_INVALID_JSON', error: `Invalid envelope JSON: ${err.message}` };
    }
  } else if (rawInput && typeof rawInput === 'object') {
    envelopeObj = rawInput;
    totalBytes = Buffer.byteLength(canonicalJsonStringify(rawInput), 'utf8');
  } else {
    return { ok: false, code: 'INVALID_INPUT', error: 'Envelope input must be Buffer, string, or object' };
  }

  if (!envelopeObj || typeof envelopeObj !== 'object' || Array.isArray(envelopeObj)) {
    return { ok: false, code: 'INVALID_ENVELOPE', error: 'Envelope root must be a JSON object' };
  }

  const { magic, format, schemaVersion, encoding, payloadSizeBytes, payloadSha256, redacted, payloadEncoded } = envelopeObj;
  if (!SUPPORTED_FORMATS.includes(format)) {
    return { ok: false, code: 'UNSUPPORTED_FORMAT', error: `Unsupported format: ${String(format)}` };
  }
  if (magic !== ENVELOPE_MAGIC[format]) {
    return { ok: false, code: 'UNKNOWN_MAGIC', error: `Magic mismatch: expected ${ENVELOPE_MAGIC[format]}, got ${String(magic)}` };
  }
  if (
    !Number.isInteger(schemaVersion) ||
    schemaVersion < MIN_SAVE_SCHEMA_VERSION ||
    schemaVersion > MAX_SAVE_SCHEMA_VERSION
  ) {
    return { ok: false, code: 'INVALID_SCHEMA_VERSION', error: `Invalid schemaVersion: ${String(schemaVersion)}` };
  }
  if (!SUPPORTED_ENCODINGS.includes(encoding)) {
    return { ok: false, code: 'UNSUPPORTED_ENCODING', error: `Unsupported encoding: ${String(encoding)}` };
  }
  if (redacted !== true) {
    return { ok: false, code: 'UNREDACTED_ENVELOPE', error: 'Envelope redacted flag must be true' };
  }
  if (typeof payloadEncoded !== 'string' || payloadEncoded.length === 0) {
    return { ok: false, code: 'TRUNCATED_PAYLOAD', error: 'Missing payloadEncoded content' };
  }

  let decodedBuf;
  if (encoding === 'base64') {
    if (!/^[A-Za-z0-9+/=]+$/.test(payloadEncoded) || payloadEncoded.length % 4 !== 0) {
      return { ok: false, code: 'INVALID_BASE64', error: 'Malformed base64 payload' };
    }
    decodedBuf = Buffer.from(payloadEncoded, 'base64');
  } else {
    decodedBuf = Buffer.from(payloadEncoded, 'utf8');
  }

  if (Number.isInteger(payloadSizeBytes) && decodedBuf.byteLength !== payloadSizeBytes) {
    return {
      ok: false,
      code: 'TRUNCATED_PAYLOAD',
      error: `Payload size mismatch: expected ${payloadSizeBytes}, got ${decodedBuf.byteLength}`,
    };
  }

  const actualSha = sha256Hex(decodedBuf);
  if (actualSha !== payloadSha256) {
    return {
      ok: false,
      code: 'CHECKSUM_MISMATCH',
      error: `Payload SHA-256 mismatch: expected ${String(payloadSha256)}, got ${actualSha}`,
    };
  }

  let payload;
  try {
    payload = JSON.parse(decodedBuf.toString('utf8'));
  } catch (err) {
    return { ok: false, code: 'CORRUPT_PAYLOAD_JSON', error: `Corrupt payload JSON: ${err.message}` };
  }

  const piiFindings = detectPiiFindings(payload);
  if (piiFindings.length > 0) {
    return {
      ok: false,
      code: 'UNREDACTED_PII',
      error: `Unredacted PII found at ${piiFindings[0].path} (${piiFindings[0].kind})`,
      findings: piiFindings,
    };
  }

  return {
    ok: true,
    magic,
    format,
    schemaVersion,
    encoding,
    sizeBytes: totalBytes,
    payloadSizeBytes: decodedBuf.byteLength,
    payloadSha256: actualSha,
    redacted: true,
    payload,
    diagnostics: {
      hadBom,
      hadCrlf,
      unknownExtensionsPreserved: Boolean(payload?.extensions && Object.keys(payload.extensions).length > 0),
    },
  };
}
