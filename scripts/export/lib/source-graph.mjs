/**
 * @file scripts/export/lib/source-graph.mjs
 * Session 0 M4 Wave W401 Seat 401A: Catalog Inventory & Source Dependency Graph.
 *
 * Implements `inventory(manifest, catalog) -> SourceGraph`, resolving overrides,
 * variants, references, hidden/active states, and strictly rejecting:
 * - spoofed filenames / path traversal (`SPOOFED_FILENAME`)
 * - case-insensitive ID or path collisions (`CASE_COLLISION`)
 * - orphan override/variant master IDs (`ORPHAN_MASTER_ID`)
 */

import crypto from 'node:crypto';

export class SourceGraphError extends Error {
  constructor(code, message, detail = {}) {
    super(message);
    this.name = 'SourceGraphError';
    this.code = code;
    this.detail = detail;
  }
}

export function canonicalJson(value) {
  if (value === null || typeof value !== 'object') {
    if (typeof value === 'number' && !Number.isFinite(value)) return 'null';
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJson(item)).join(',')}]`;
  }
  const keys = Object.keys(value).sort();
  return `{${keys
    .filter((k) => value[k] !== undefined)
    .map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`)
    .join(',')}}`;
}

export function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function validateSourcePath(sourcePath, ownerId) {
  if (typeof sourcePath !== 'string' || sourcePath.trim() === '') {
    throw new SourceGraphError(
      'SPOOFED_FILENAME',
      `entry '${ownerId}' has empty source path`,
      { ownerId, sourcePath },
    );
  }
  const normalized = sourcePath.replace(/\\/g, '/');
  if (
    normalized.includes('..') ||
    normalized.startsWith('/') ||
    !normalized.startsWith('src/content/packs/') ||
    !/\.(js|mjs|json)$/i.test(normalized)
  ) {
    throw new SourceGraphError(
      'SPOOFED_FILENAME',
      `entry '${ownerId}' has spoofed or out-of-root source path '${sourcePath}'`,
      { ownerId, sourcePath },
    );
  }
  const base = normalized.split('/').pop();
  if (!base || base.startsWith('.') || base.includes('\0') || base.includes(' ')) {
    throw new SourceGraphError(
      'SPOOFED_FILENAME',
      `entry '${ownerId}' has malformed filename '${base}'`,
      { ownerId, sourcePath },
    );
  }
  return normalized;
}

/**
 * Core 401A API:
 * inventory(manifest, catalog) -> SourceGraph
 */
export function inventory(manifest, catalog, options = {}) {
  const packs = Array.isArray(manifest?.packs) ? manifest.packs : [];
  const entries = Array.isArray(catalog) ? catalog : [];

  const seenPackIds = new Map();
  const seenLowerPaths = new Map();
  const packMap = new Map();

  for (const p of packs) {
    const pid = String(p.id || p.packId || '');
    if (!pid) {
      throw new SourceGraphError('INVALID_PACK', 'manifest pack entry missing id');
    }
    const lowerPid = pid.toLowerCase();
    if (seenPackIds.has(lowerPid) && seenPackIds.get(lowerPid) !== pid) {
      throw new SourceGraphError(
        'CASE_COLLISION',
        `pack id case collision between '${seenPackIds.get(lowerPid)}' and '${pid}'`,
        { first: seenPackIds.get(lowerPid), second: pid },
      );
    }
    seenPackIds.set(lowerPid, pid);
    packMap.set(pid, {
      id: pid,
      domain: p.domain || 'unknown',
      enabled: p.enabled !== false,
    });
  }

  const seenEntryIds = new Map();
  const entryMap = new Map();
  const nodes = [];
  const edges = [];

  for (const raw of entries) {
    const id = String(raw.id || '');
    if (!id) {
      throw new SourceGraphError('INVALID_ENTRY', 'catalog entry missing id');
    }
    const lowerId = id.toLowerCase();
    if (seenEntryIds.has(lowerId)) {
      const existing = seenEntryIds.get(lowerId);
      if (existing !== id) {
        throw new SourceGraphError(
          'CASE_COLLISION',
          `entry id case collision between '${existing}' and '${id}'`,
          { first: existing, second: id },
        );
      }
      throw new SourceGraphError(
        'DUPLICATE_ENTRY_ID',
        `duplicate catalog entry id '${id}'`,
        { id },
      );
    }
    seenEntryIds.set(lowerId, id);

    const sourcePath = validateSourcePath(raw.sourcePath, id);
    const lowerPath = sourcePath.toLowerCase();
    if (seenLowerPaths.has(lowerPath) && seenLowerPaths.get(lowerPath) !== sourcePath) {
      throw new SourceGraphError(
        'CASE_COLLISION',
        `source path case collision between '${seenLowerPaths.get(lowerPath)}' and '${sourcePath}'`,
        { first: seenLowerPaths.get(lowerPath), second: sourcePath },
      );
    }
    seenLowerPaths.set(lowerPath, sourcePath);

    // Optional filename prefix verification if expectedPrefix is declared
    if (raw.expectedFilename && !sourcePath.endsWith(`/${raw.expectedFilename}`)) {
      throw new SourceGraphError(
        'SPOOFED_FILENAME',
        `entry '${id}' claimed filename '${raw.expectedFilename}' but path is '${sourcePath}'`,
        { id, expectedFilename: raw.expectedFilename, sourcePath },
      );
    }

    const packInfo = packMap.get(raw.packId);
    const hidden = Boolean(raw.hidden);
    const active = raw.active !== false && !hidden && (packInfo ? packInfo.enabled : true);

    const node = {
      id,
      packId: raw.packId || 'unknown',
      domain: raw.domain || packInfo?.domain || 'unknown',
      sourcePath,
      hidden,
      active,
      overrideOf: raw.overrideOf || null,
      variantOf: raw.variantOf || null,
      refs: Array.isArray(raw.refs) ? [...raw.refs].sort() : [],
    };
    entryMap.set(id, node);
    nodes.push(node);
  }

  // Second pass: resolve overrides, variants, and references (reject orphan master IDs)
  let overrideCount = 0;
  let variantCount = 0;
  for (const node of nodes) {
    if (node.overrideOf) {
      if (!entryMap.has(node.overrideOf)) {
        throw new SourceGraphError(
          'ORPHAN_MASTER_ID',
          `override '${node.id}' references missing master id '${node.overrideOf}'`,
          { id: node.id, masterId: node.overrideOf },
        );
      }
      overrideCount += 1;
      edges.push({ from: node.id, to: node.overrideOf, kind: 'override' });
    }
    if (node.variantOf) {
      if (!entryMap.has(node.variantOf)) {
        throw new SourceGraphError(
          'ORPHAN_MASTER_ID',
          `variant '${node.id}' references missing master id '${node.variantOf}'`,
          { id: node.id, masterId: node.variantOf },
        );
      }
      variantCount += 1;
      edges.push({ from: node.id, to: node.variantOf, kind: 'variant' });
    }
    for (const refId of node.refs) {
      if (!entryMap.has(refId)) {
        throw new SourceGraphError(
          'ORPHAN_MASTER_ID',
          `entry '${node.id}' references missing target id '${refId}'`,
          { id: node.id, targetId: refId },
        );
      }
      edges.push({ from: node.id, to: refId, kind: 'ref' });
    }
  }

  nodes.sort((a, b) => a.id.localeCompare(b.id));
  edges.sort(
    (a, b) =>
      a.from.localeCompare(b.from) ||
      a.to.localeCompare(b.to) ||
      a.kind.localeCompare(b.kind),
  );

  const activeCount = nodes.filter((n) => n.active).length;
  const hiddenCount = nodes.filter((n) => n.hidden).length;

  const core = {
    schemaVersion: 1,
    packCount: packMap.size,
    entryCount: nodes.length,
    activeCount,
    hiddenCount,
    overrideCount,
    variantCount,
    edgeCount: edges.length,
    allowlistSummary: options.allowlistSummary || null,
    nodes,
    edges,
  };

  return {
    ...core,
    digest: sha256Hex(canonicalJson(core)),
  };
}
