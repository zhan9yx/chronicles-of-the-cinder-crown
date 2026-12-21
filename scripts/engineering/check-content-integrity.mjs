#!/usr/bin/env node
/**
 * Ticket 414B: Content Pack Integrity & Delta Chunk Digest Verifier.
 * Verifies src/content/packs/manifest.json, semantic_material_table.json,
 * zero unauthorized debug artifacts, zero missing referenced pack modules,
 * and deterministic chunk digests for delta upgrade & rollback tables.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DEFAULT_PACK_MANIFEST = path.join(REPO_ROOT, 'src/content/packs/manifest.json');
const DEFAULT_SEMANTIC_TABLE = path.join(REPO_ROOT, 'docs/architecture_research/semantic_material_table.json');

const DEBUG_ARTIFACT_RE = /(?:^|\/)(?:debug_|test_|spike_only|dev_scratch|__tests__)/i;

export function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

export function sha256File(absPath) {
  return sha256Buffer(fs.readFileSync(absPath));
}

/**
 * Splits a sorted list of file digests into deterministic update chunks for
 * delta upgrade and rollback verification.
 */
export function buildChunkTable(entries, chunkSize = 8) {
  const sorted = [...entries].sort((a, b) => String(a.id).localeCompare(String(b.id)));
  const chunks = [];
  for (let i = 0; i < sorted.length; i += chunkSize) {
    const slice = sorted.slice(i, i + chunkSize);
    const chunkId = `chunk_${String(Math.floor(i / chunkSize)).padStart(3, '0')}`;
    const totalBytes = slice.reduce((acc, item) => acc + (Number(item.sizeBytes) || 0), 0);
    const digestInput = slice.map((item) => `${item.id}:${item.sha256}`).join('\n');
    chunks.push({
      chunkId,
      itemCount: slice.length,
      totalBytes,
      sha256: sha256Buffer(Buffer.from(digestInput, 'utf8')),
      itemIds: slice.map((item) => item.id),
    });
  }
  return chunks;
}

/**
 * Computes a deterministic delta upgrade & rollback table between two chunk lists.
 */
export function buildDeltaAndRollbackTables(prevChunks, nextChunks) {
  const prevById = new Map((prevChunks || []).map((c) => [c.chunkId, c]));
  const nextById = new Map((nextChunks || []).map((c) => [c.chunkId, c]));

  const deltaUpgradeTable = [];
  const rollbackTable = [];

  for (const [chunkId, nextChunk] of nextById.entries()) {
    const prevChunk = prevById.get(chunkId);
    if (!prevChunk) {
      deltaUpgradeTable.push({
        chunkId,
        action: 'add',
        toSha256: nextChunk.sha256,
        bytes: nextChunk.totalBytes,
      });
      rollbackTable.push({
        chunkId,
        action: 'remove',
        fromSha256: nextChunk.sha256,
      });
    } else if (prevChunk.sha256 !== nextChunk.sha256) {
      deltaUpgradeTable.push({
        chunkId,
        action: 'replace',
        fromSha256: prevChunk.sha256,
        toSha256: nextChunk.sha256,
        bytes: nextChunk.totalBytes,
      });
      rollbackTable.push({
        chunkId,
        action: 'restore',
        fromSha256: nextChunk.sha256,
        toSha256: prevChunk.sha256,
        bytes: prevChunk.totalBytes,
      });
    }
  }

  for (const [chunkId, prevChunk] of prevById.entries()) {
    if (!nextById.has(chunkId)) {
      deltaUpgradeTable.push({
        chunkId,
        action: 'remove',
        fromSha256: prevChunk.sha256,
      });
      rollbackTable.push({
        chunkId,
        action: 'restore',
        toSha256: prevChunk.sha256,
        bytes: prevChunk.totalBytes,
      });
    }
  }

  return { deltaUpgradeTable, rollbackTable };
}

export function checkContentIntegrity(options = {}) {
  const manifestPath = options.manifestPath ? path.resolve(options.manifestPath) : DEFAULT_PACK_MANIFEST;
  const semanticTablePath = options.semanticTablePath
    ? path.resolve(options.semanticTablePath)
    : DEFAULT_SEMANTIC_TABLE;
  const packsRoot = path.dirname(manifestPath);

  const errors = [];
  const checkedItems = [];

  if (!fs.existsSync(semanticTablePath)) {
    errors.push(`Missing semantic material table: ${semanticTablePath}`);
  } else {
    const semBuf = fs.readFileSync(semanticTablePath);
    try {
      const semJson = JSON.parse(semBuf.toString('utf8'));
      if (!semJson || typeof semJson !== 'object') {
        errors.push('semantic_material_table.json must be a JSON object');
      } else {
        checkedItems.push({
          id: 'semantic_material_table',
          path: 'docs/architecture_research/semantic_material_table.json',
          sizeBytes: semBuf.byteLength,
          sha256: sha256Buffer(semBuf),
        });
      }
    } catch (err) {
      errors.push(`Invalid semantic_material_table.json: ${err.message}`);
    }
  }

  if (!fs.existsSync(manifestPath)) {
    errors.push(`Missing pack manifest: ${manifestPath}`);
    return {
      ok: false,
      errors,
      packCount: 0,
      checkedItems,
      chunks: [],
      integritySha256: null,
    };
  }

  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch (err) {
    errors.push(`Failed to parse pack manifest: ${err.message}`);
    return {
      ok: false,
      errors,
      packCount: 0,
      checkedItems,
      chunks: [],
      integritySha256: null,
    };
  }

  const packs = Array.isArray(manifest.packs) ? manifest.packs : [];
  if (packs.length === 0) {
    errors.push('Pack manifest contains zero packs');
  }

  for (const pack of packs) {
    const packId = String(pack?.packId || '');
    const modRel = String(pack?.modulePath || '');
    if (!packId || !modRel) {
      errors.push(`Malformed pack entry in manifest: ${JSON.stringify(pack)}`);
      continue;
    }
    if (DEBUG_ARTIFACT_RE.test(modRel) || DEBUG_ARTIFACT_RE.test(packId)) {
      errors.push(`Unauthorized debug/test artifact in release pack manifest: ${packId} (${modRel})`);
      continue;
    }
    if (pack.disabled === true || pack.enabled === false) {
      errors.push(`Disabled pack must not remain active in release manifest: ${packId}`);
      continue;
    }

    const absModPath = path.resolve(packsRoot, modRel);
    if (!fs.existsSync(absModPath)) {
      errors.push(`Missing referenced pack module for ${packId}: ${modRel}`);
      continue;
    }
    const buf = fs.readFileSync(absModPath);
    checkedItems.push({
      id: packId,
      path: modRel,
      sizeBytes: buf.byteLength,
      sha256: sha256Buffer(buf),
    });
  }

  const chunks = buildChunkTable(checkedItems, 8);
  const integritySha256 = sha256Buffer(
    Buffer.from(chunks.map((c) => `${c.chunkId}:${c.sha256}`).join('\n'), 'utf8')
  );

  return {
    ok: errors.length === 0,
    errors,
    packCount: packs.length,
    checkedCount: checkedItems.length,
    chunkCount: chunks.length,
    chunks,
    integritySha256,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const res = checkContentIntegrity();
  console.log(
    JSON.stringify({
      ok: res.ok,
      packCount: res.packCount,
      checkedCount: res.checkedCount,
      chunkCount: res.chunkCount,
      integritySha256: res.integritySha256,
      errors: res.errors,
    })
  );
  if (!res.ok) process.exit(1);
}
