/**
 * Ticket R03B: Pure Node ESM release compliance evidence library.
 *
 * Strictly separates 5 maturity/provenance states:
 *   unauthorized | demo | enabled | measured | released
 *
 * Enforces:
 * - Zero conflation of demo/synthetic outputs with measured/released evidence.
 * - Complete third-party license coverage, locale/subtitle coverage, privacy-by-default.
 * - Zero credential/secret/private-key leaks and zero unredacted PII in crash logs.
 * - Rejection of unknown/unmapped assets or frozen assets accidentally activated.
 */

import crypto from 'node:crypto';

export const EVIDENCE_STATES = Object.freeze([
  'unauthorized',
  'demo',
  'enabled',
  'measured',
  'released',
]);

const SENSITIVE_KEY_RE = /(private[_-]?key|secret|password|auth[_-]?token|api[_-]?key|access[_-]?token|steam[_-]?ticket)/i;
const SENSITIVE_VAL_RE = /(BEGIN [A-Z ]*PRIVATE KEY|ghp_[A-Za-z0-9]{10,}|sk-[A-Za-z0-9]{10,}|AIza[0-9A-Za-z_-]{20,})/;
const EMAIL_RE = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/;
const HOME_PATH_RE = /(\/Users\/[A-Za-z0-9._-]+\/|\/home\/[A-Za-z0-9._-]+\/|[A-Za-z]:\\Users\\[A-Za-z0-9._-]+\\)/;

export function sha256Hex(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), 'utf8');
  return crypto.createHash('sha256').update(buf).digest('hex');
}

export function scanForCredentialLeaks(value, pathPrefix = 'root', out = []) {
  if (value === null || value === undefined) return out;
  if (typeof value === 'string') {
    if (SENSITIVE_VAL_RE.test(value)) {
      out.push(`Leaked secret value detected at ${pathPrefix}`);
    }
    return out;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      scanForCredentialLeaks(value[i], `${pathPrefix}[${i}]`, out);
    }
    return out;
  }
  if (typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      const nextPath = `${pathPrefix}.${k}`;
      if (SENSITIVE_KEY_RE.test(k)) {
        const isRedacted = v === null || v === '' || v === '[REDACTED]' || v === '[REDACTED_TOKEN]';
        if (!isRedacted) {
          out.push(`Leaked credential field "${k}" at ${nextPath}`);
        }
      }
      if (k === 'steamAppId' && Number(v) === 480) {
        out.push(`Forbidden Steam Spacewar test AppID 480 at ${nextPath}`);
      }
      scanForCredentialLeaks(v, nextPath, out);
    }
  }
  return out;
}

export function scanCrashLogsForPii(crashLogs) {
  const errors = [];
  if (!Array.isArray(crashLogs)) return errors;
  for (let i = 0; i < crashLogs.length; i += 1) {
    const raw = typeof crashLogs[i] === 'string' ? crashLogs[i] : JSON.stringify(crashLogs[i]);
    if (EMAIL_RE.test(raw)) {
      errors.push(`Unredacted email PII in crashLogs[${i}]`);
    }
    if (HOME_PATH_RE.test(raw)) {
      errors.push(`Unredacted home directory path in crashLogs[${i}]`);
    }
  }
  return errors;
}

export function validateAssetMapping(mapping) {
  const errors = [];
  const stateCounts = {
    unauthorized: 0,
    demo: 0,
    enabled: 0,
    measured: 0,
    released: 0,
  };

  if (!Array.isArray(mapping) || mapping.length === 0) {
    errors.push('Asset mapping must be a non-empty array');
    return { errors, stateCounts };
  }

  for (let i = 0; i < mapping.length; i += 1) {
    const entry = mapping[i];
    if (!entry || typeof entry !== 'object') {
      errors.push(`mapping[${i}] must be an object`);
      continue;
    }
    const id = String(entry.id || '').trim();
    const source = String(entry.source || '').trim();
    const state = String(entry.state || '').trim();
    const provenance = String(entry.provenance || '').trim();

    if (!id) {
      errors.push(`mapping[${i}] missing asset id`);
    }
    if (!source || source === 'unknown') {
      errors.push(`Unknown or unmapped asset source for "${id || `index_${i}`}"`);
    }
    if (!EVIDENCE_STATES.includes(state)) {
      errors.push(`Invalid evidence state "${state}" for "${id || `index_${i}`}"`);
      continue;
    }

    stateCounts[state] += 1;

    if (entry.frozen === true && (state === 'enabled' || state === 'measured' || state === 'released')) {
      errors.push(`Frozen asset "${id}" cannot be activated in state "${state}"`);
    }
    if (entry.authorized === false && state !== 'unauthorized') {
      errors.push(`Unauthorized asset "${id}" cannot be promoted to state "${state}"`);
    }
    if (
      (provenance === 'demo_screenshot' || provenance === 'synthetic_sandbox_verification') &&
      (state === 'measured' || state === 'released')
    ) {
      errors.push(`Demo/synthetic provenance "${provenance}" on "${id}" cannot be marked "${state}"`);
    }
    if (state === 'released' && !entry.verifiedProofSha256) {
      errors.push(`Released asset "${id}" missing verifiedProofSha256`);
    }
  }

  return { errors, stateCounts };
}

export function validateLicenseCoverage(requiredComponents, licenses) {
  const errors = [];
  if (!Array.isArray(licenses) || licenses.length === 0) {
    errors.push('Third-party licenses list cannot be empty');
    return errors;
  }

  const byName = new Map();
  for (const lic of licenses) {
    if (!lic || typeof lic !== 'object') continue;
    const name = String(lic.name || '').trim();
    const spdx = String(lic.spdxLicense || '').trim();
    if (!name || !spdx || spdx.toLowerCase() === 'unknown') {
      errors.push(`Invalid or missing SPDX license for component "${name || 'unnamed'}"`);
      continue;
    }
    byName.set(name, spdx);
  }

  for (const comp of requiredComponents || []) {
    const compName = typeof comp === 'string' ? comp : String(comp?.name || '').trim();
    if (!compName) continue;
    if (!byName.has(compName)) {
      errors.push(`Missing license entry for required component "${compName}"`);
    }
  }
  return errors;
}

export function validateLocaleAndPrivacy(receipts) {
  const errors = [];
  const locale = receipts?.localeConfig || null;
  if (!locale || !Array.isArray(locale.supportedLocales) || locale.supportedLocales.length === 0) {
    errors.push('Missing supportedLocales declaration');
  } else {
    if (!locale.supportedLocales.includes('zh-CN') || !locale.supportedLocales.includes('en-US')) {
      errors.push('supportedLocales must include both zh-CN and en-US');
    }
    if (locale.subtitlesSupported !== true) {
      errors.push('Subtitles support must be enabled');
    }
  }

  const privacy = receipts?.privacyConfig || null;
  if (!privacy || privacy.externalTelemetryDefaultOff !== true) {
    errors.push('Privacy toggle externalTelemetryDefaultOff must be true by default');
  }
  if (!privacy || privacy.crashLogsDeidentified !== true) {
    errors.push('Privacy toggle crashLogsDeidentified must be true');
  }
  return errors;
}
