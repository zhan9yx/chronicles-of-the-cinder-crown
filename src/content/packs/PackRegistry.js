/**
 * @file src/content/packs/PackRegistry.js
 * Isolated Track C asset pack manifest parser and registry.
 *
 * Enforces:
 * - Frozen contractVersion compatibility against src/contracts/validators.js.
 * - Strict domain membership in ASSET_PACK_DOMAINS.
 * - Path containment so manifest modulePath entries stay strictly inside
 *   src/content/packs/** (rejecting parent traversal or external specifiers).
 */

import defaultManifest from './manifest.json' with { type: 'json' };
import {
  ASSET_PACK_DOMAINS,
  CONTRACT_VERSION,
  validateContractVersion,
} from '../../contracts/validators.js';

const SLUG_PATTERN = /^[a-z0-9][a-z0-9_.:-]{1,95}$/;
const SAFE_RELATIVE_PACK_PATH = /^\.\/[a-zA-Z0-9._/-]+\.(?:js|mjs)$/;

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isSafePackModulePath(modulePath) {
  if (!isNonEmptyString(modulePath)) return false;
  if (!SAFE_RELATIVE_PACK_PATH.test(modulePath)) return false;
  const segments = modulePath.split('/');
  return !segments.includes('..');
}

/**
 * Validates a Track C packs manifest.json object.
 *
 * @param {object} manifest
 * @returns {{ ok: boolean, errors: Array<{ path: string, code: string, message: string }> }}
 */
export function validateManifest(manifest) {
  const errors = [];
  if (!isPlainObject(manifest)) {
    errors.push({
      path: 'manifest',
      code: 'INVALID_MANIFEST',
      message: 'Pack manifest must be a plain object',
    });
    return { ok: false, errors };
  }

  if (manifest.schemaVersion !== 1) {
    errors.push({
      path: 'schemaVersion',
      code: 'INVALID_SCHEMA_VERSION',
      message: `Manifest schemaVersion must be 1, received ${JSON.stringify(manifest.schemaVersion)}`,
    });
  }

  const contractCheck = validateContractVersion(manifest.contractVersion);
  if (!contractCheck.ok) {
    errors.push(...contractCheck.errors);
  }

  if (!Array.isArray(manifest.packs)) {
    errors.push({
      path: 'packs',
      code: 'INVALID_PACKS_ARRAY',
      message: 'Manifest packs must be an array',
    });
    return { ok: errors.length === 0, errors };
  }

  const seenPackIds = new Set();
  for (let i = 0; i < manifest.packs.length; i += 1) {
    const entry = manifest.packs[i];
    const p = `packs[${i}]`;
    if (!isPlainObject(entry)) {
      errors.push({
        path: p,
        code: 'INVALID_MANIFEST_ENTRY',
        message: 'Manifest pack entry must be a plain object',
      });
      continue;
    }
    if (!isNonEmptyString(entry.packId) || !SLUG_PATTERN.test(entry.packId)) {
      errors.push({
        path: `${p}.packId`,
        code: 'INVALID_PACK_ID',
        message: 'packId must be a valid lowercase slug',
      });
    } else if (seenPackIds.has(entry.packId)) {
      errors.push({
        path: `${p}.packId`,
        code: 'DUPLICATE_PACK_ID',
        message: `Duplicate packId "${entry.packId}" in manifest`,
      });
    } else {
      seenPackIds.add(entry.packId);
    }

    if (!ASSET_PACK_DOMAINS.includes(entry.domain)) {
      errors.push({
        path: `${p}.domain`,
        code: 'INVALID_PACK_DOMAIN',
        message: `Unknown asset pack domain ${JSON.stringify(entry.domain)}`,
      });
    }

    const hasLoader = typeof entry.loader === 'function';
    const modulePath = entry.modulePath ?? entry.path;
    if (!hasLoader && !isSafePackModulePath(modulePath)) {
      errors.push({
        path: `${p}.modulePath`,
        code: 'INVALID_MODULE_PATH',
        message:
          'Manifest entry must declare a safe relative modulePath under "./" ending in .js/.mjs (without "..") or provide a loader function',
      });
    }
  }

  return { ok: errors.length === 0, errors };
}

export class PackRegistry {
  /**
   * @param {object} [options]
   * @param {object} [options.manifest]
   * @param {string} [options.baseUrl]
   */
  constructor(options = {}) {
    const manifest = options.manifest ?? defaultManifest;
    const validation = validateManifest(manifest);
    if (!validation.ok) {
      const summary = validation.errors.map((e) => `${e.path}: ${e.message}`).join('; ');
      throw new Error(`Invalid Track C asset pack manifest: ${summary}`);
    }

    this._schemaVersion = manifest.schemaVersion;
    this._contractVersion = manifest.contractVersion ?? CONTRACT_VERSION;
    this._baseUrl = isNonEmptyString(options.baseUrl) ? options.baseUrl : import.meta.url;

    /** @type {Map<string, Readonly<object>>} */
    this._entries = new Map();

    for (const rawEntry of manifest.packs) {
      this.registerManifestEntry(rawEntry);
    }
  }

  get schemaVersion() {
    return this._schemaVersion;
  }

  get contractVersion() {
    return this._contractVersion;
  }

  get baseUrl() {
    return this._baseUrl;
  }

  /**
   * Register a lazy-loadable asset pack manifest entry.
   *
   * @param {object} entry
   * @param {{ override?: boolean }} [options]
   */
  registerManifestEntry(entry, options = {}) {
    if (!isPlainObject(entry)) {
      throw new TypeError('PackRegistry.registerManifestEntry requires a plain object');
    }
    if (!isNonEmptyString(entry.packId) || !SLUG_PATTERN.test(entry.packId)) {
      throw new TypeError(`Invalid asset packId ${JSON.stringify(entry.packId)}`);
    }
    if (!ASSET_PACK_DOMAINS.includes(entry.domain)) {
      throw new TypeError(`Unknown asset pack domain ${JSON.stringify(entry.domain)}`);
    }
    if (this._entries.has(entry.packId) && options.override !== true) {
      throw new Error(`Asset pack "${entry.packId}" is already registered`);
    }

    const loader = typeof entry.loader === 'function' ? entry.loader : null;
    const modulePath = entry.modulePath ?? entry.path ?? null;
    if (!loader && !isSafePackModulePath(modulePath)) {
      throw new TypeError(
        `Asset pack "${entry.packId}" requires a safe relative modulePath under "./" (no "..") or a loader function`
      );
    }

    const resolvedUrl = modulePath ? new URL(modulePath, this._baseUrl).href : null;
    const normalized = Object.freeze({
      packId: entry.packId,
      domain: entry.domain,
      packVersion: isNonEmptyString(entry.packVersion) ? entry.packVersion : '1.0.0',
      modulePath,
      resolvedUrl,
      loader,
      baseClassesUsed: Object.freeze(
        Array.isArray(entry.baseClassesUsed) ? [...entry.baseClassesUsed] : []
      ),
      polityIds: Object.freeze(Array.isArray(entry.polityIds) ? [...entry.polityIds] : []),
      enabled: entry.enabled !== false,
    });

    this._entries.set(normalized.packId, normalized);
    return normalized;
  }

  unregister(packId) {
    return this._entries.delete(packId);
  }

  has(packId) {
    return this._entries.has(packId);
  }

  get(packId) {
    return this._entries.get(packId) ?? null;
  }

  listAll() {
    return Object.freeze(Array.from(this._entries.values()));
  }

  listByDomain(domain) {
    const out = [];
    for (const entry of this._entries.values()) {
      if (entry.domain === domain) {
        out.push(entry);
      }
    }
    return out;
  }

  listDomains() {
    const domains = new Set();
    for (const entry of this._entries.values()) {
      domains.add(entry.domain);
    }
    return Array.from(domains);
  }

  getManifestMeta() {
    return Object.freeze({
      schemaVersion: this._schemaVersion,
      contractVersion: this._contractVersion,
      packCount: this._entries.size,
    });
  }

  clear() {
    this._entries.clear();
  }
}

export function createPackRegistry(options = {}) {
  return new PackRegistry(options);
}

export { defaultManifest };
