import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { inspectGlb } from '../lib/glb-writer.mjs';

const digest = bytes => createHash('sha256').update(bytes).digest('hex');

export function fileStamp(filename) {
  const stat = fs.statSync(filename, { throwIfNoEntry: false });
  if (!stat?.isFile() || stat.size === 0) return null;
  return { size: stat.size, mtimeMs: stat.mtimeMs, ctimeMs: stat.ctimeMs, ino: stat.ino };
}

export function artifactReceipt(filename, sha256) {
  const stamp = fileStamp(filename);
  return stamp && { ...stamp, sha256: sha256 || digest(fs.readFileSync(filename)) };
}

export function artifactIntact(filename, prior) {
  if (!prior?.sha256) return false;
  const current = fileStamp(filename);
  if (!current || current.size !== prior.size) return false;
  if (['mtimeMs', 'ctimeMs', 'ino'].every(field => current[field] === prior[field])) return true;
  return digest(fs.readFileSync(filename)) === prior.sha256;
}

export function hasArtifactHeader(filename, type) {
  const stamp = fileStamp(filename);
  const headerSize = type === 'glb' ? 12 : 40;
  if (!stamp || stamp.size <= headerSize) return false;
  const file = fs.openSync(filename, 'r');
  try {
    const header = Buffer.alloc(headerSize);
    if (fs.readSync(file, header) !== headerSize) return false;
    if (type === 'glb') {
      return header.toString('ascii', 0, 4) === 'glTF' && header.readUInt32LE(4) === 2 &&
        header.readUInt32LE(8) === stamp.size;
    }
    return header.toString('ascii', 0, 4) === 'CVOX' && header.readUInt16LE(4) === 1;
  } finally {
    fs.closeSync(file);
  }
}

export function inspectDiskWorldGlb(entry, catalogDir, cacheEntry = null) {
  const id = entry.id;
  const glbPath = path.join(catalogDir, `${id}.glb`);
  const metaPath = path.join(catalogDir, `${id}.meta.json`);
  const cvoxPath = path.join(catalogDir, `${id}.cvox`);
  const hasGlb = Boolean(fileStamp(glbPath));
  const hasMeta = Boolean(fileStamp(metaPath));
  if (!hasGlb || !hasMeta) {
    return {
      ok: false,
      hasGlb,
      hasMeta,
      hasCvox: false,
      cacheVerified: false,
      reason: 'glb_or_sidecar_absent',
      meta: null,
    };
  }
  try {
    const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    if (meta.entryId !== id || meta.category !== entry.category || meta.packId !== entry.packId) {
      return {
        ok: false,
        hasGlb,
        hasMeta,
        hasCvox: false,
        cacheVerified: false,
        reason: 'sidecar_identity_mismatch',
        meta,
      };
    }
    const glbStamp = fileStamp(glbPath);
    if (!hasArtifactHeader(glbPath, 'glb') || !glbStamp || glbStamp.size !== meta.stats?.glbBytes) {
      return {
        ok: false,
        hasGlb,
        hasMeta,
        hasCvox: false,
        cacheVerified: false,
        reason: 'glb_header_or_size_mismatch',
        meta,
      };
    }
    const hasCvox = Boolean(meta.stats?.cvoxWritten);
    if (hasCvox) {
      const cvoxStamp = fileStamp(cvoxPath);
      if (!hasArtifactHeader(cvoxPath, 'cvox') || !cvoxStamp || cvoxStamp.size !== meta.stats?.cvoxBytes) {
        return {
          ok: false,
          hasGlb,
          hasMeta,
          hasCvox: false,
          cacheVerified: false,
          reason: 'cvox_mismatch',
          meta,
        };
      }
    }
    let cacheVerified = false;
    if (cacheEntry?.artifacts) {
      const glbOk = artifactIntact(glbPath, cacheEntry.artifacts.glb);
      const metaOk = artifactIntact(metaPath, cacheEntry.artifacts.meta);
      const cvoxOk = !cacheEntry.artifacts.cvox || artifactIntact(cvoxPath, cacheEntry.artifacts.cvox);
      if (!glbOk || !metaOk || !cvoxOk) {
        return {
          ok: false,
          hasGlb,
          hasMeta,
          hasCvox,
          cacheVerified: false,
          reason: 'source_digest_mismatch',
          meta,
        };
      }
      cacheVerified = true;
    }
    return {
      ok: true,
      hasGlb,
      hasMeta,
      hasCvox,
      cacheVerified,
      reason: null,
      meta,
    };
  } catch {
    return {
      ok: false,
      hasGlb,
      hasMeta,
      hasCvox: false,
      cacheVerified: false,
      reason: 'invalid_sidecar_json',
      meta: null,
    };
  }
}

export function publishStagedAsset(result, outDir) {
  const glb = fs.readFileSync(result.glbPath);
  const { valid, errors } = inspectGlb(glb);
  if (!valid || glb.length !== result.meta.stats?.glbBytes) {
    throw new Error(`Invalid staged GLB: ${errors.join(', ')}`);
  }
  if (result.meta.stats.cvoxWritten !== Boolean(result.cvoxPath) ||
      (result.cvoxPath && (!hasArtifactHeader(result.cvoxPath, 'cvox') ||
        fileStamp(result.cvoxPath)?.size !== result.meta.stats.cvoxBytes))) {
    throw new Error('Invalid staged CVOX');
  }

  const updated = [];
  const output = {};
  try {
    for (const [kind, input] of Object.entries({ glb: result.glbPath, cvox: result.cvoxPath, meta: result.metaPath })) {
      if (!input) continue;
      const dest = path.join(outDir, path.basename(input));
      const bytes = kind === 'glb' ? glb : fs.readFileSync(input);
      const sha256 = digest(bytes);
      const current = fileStamp(dest);
      if (current?.size === bytes.length && digest(fs.readFileSync(dest)) === sha256) {
        output[kind] = artifactReceipt(dest, sha256);
        continue;
      }
      const backup = fs.existsSync(dest) ? `${input}.prior` : null;
      if (backup) {
        try { fs.linkSync(dest, backup); }
        catch { fs.copyFileSync(dest, backup); }
      }
      fs.renameSync(input, dest);
      updated.push({ dest, backup });
      output[kind] = artifactReceipt(dest, sha256);
    }
    return output;
  } catch (error) {
    for (const { dest, backup } of updated.reverse()) {
      if (backup) fs.renameSync(backup, dest);
      else fs.unlinkSync(dest);
    }
    throw error;
  }
}
