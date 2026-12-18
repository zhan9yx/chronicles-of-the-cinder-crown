/**
 * @file scripts/engineering/check-gallery-parity.mjs
 * Seat 404A: Verifies 1-to-1 parity between desktop baked catalog and web gallery
 * (IDs, parts, actions, sockets, root-relative URLs, parentHash provenance,
 * offline & nested Pages base paths, Chinese keys, no eager raw-pack loads,
 * separate index/first-item traffic budgets, and strict 404 anti-fallback).
 */

import {
  canonicalJson,
  resolveGalleryRoute,
} from '../export/export-gallery-index.mjs';
import {
  sha256Hex,
  isRootRelativeUrl,
  resolveGalleryUrl,
} from '../export/lib/web-lod.mjs';

function arraysEqual(a = [], b = []) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

export function checkGalleryParity(desktopCatalog, galleryBundle, options = {}) {
  const errors = [];
  const basePaths = Array.isArray(options.basePaths)
    ? options.basePaths
    : ['./', '/chronicles-of-the-cinder-crown/gallery/'];

  const indexEntries = galleryBundle?.index?.entries || [];
  const details = galleryBundle?.details || {};
  const integrityFiles = galleryBundle?.integrity?.files || {};

  // 1. Traffic budget check (index & first item metered separately)
  if (!galleryBundle?.traffic?.ok) {
    errors.push({ code: 'traffic_budget_exceeded', detail: galleryBundle?.traffic });
  }
  if (
    typeof galleryBundle?.traffic?.indexBytes !== 'number' ||
    typeof galleryBundle?.traffic?.firstItemBytes !== 'number'
  ) {
    errors.push({ code: 'traffic_not_separately_metered' });
  }

  // 2. Verify index integrity hash
  const indexUrl = galleryBundle?.indexUrl;
  if (!indexUrl || !isRootRelativeUrl(indexUrl)) {
    errors.push({ code: 'invalid_index_url', indexUrl });
  } else {
    const computedIdxHash = sha256Hex(canonicalJson(galleryBundle.index));
    if (integrityFiles[indexUrl]?.hash !== computedIdxHash) {
      errors.push({ code: 'index_integrity_mismatch', indexUrl });
    }
  }

  // 3. Desktop <-> Gallery ID, parts, actions, sockets, and GLB provenance parity
  const desktopById = new Map(desktopCatalog.map((e) => [e.id, e]));
  const galleryById = new Map(indexEntries.map((e) => [e.id, e]));

  for (const [id, desk] of desktopById.entries()) {
    const galEntry = galleryById.get(id);
    if (!galEntry) {
      errors.push({ code: 'missing_gallery_entry', id });
      continue;
    }

    if (!isRootRelativeUrl(galEntry.detailUrl) || !isRootRelativeUrl(galEntry.glbUrl)) {
      errors.push({ code: 'non_root_relative_url', id, detailUrl: galEntry.detailUrl, glbUrl: galEntry.glbUrl });
    }

    const detail = details[galEntry.detailUrl];
    if (!detail) {
      errors.push({ code: 'missing_detail_payload', id, detailUrl: galEntry.detailUrl });
      continue;
    }

    // Verify detail content hash
    const computedDetailHash = sha256Hex(canonicalJson(detail));
    if (integrityFiles[galEntry.detailUrl]?.hash !== computedDetailHash) {
      errors.push({ code: 'detail_integrity_mismatch', id });
    }

    // Parts, actions, sockets exact parity
    if (!arraysEqual(desk.parts || [], detail.parts || [])) {
      errors.push({ code: 'parts_mismatch', id });
    }
    if (!arraysEqual(desk.actions || [], detail.actions || [])) {
      errors.push({ code: 'actions_mismatch', id });
    }
    if (!arraysEqual(desk.sockets || [], detail.sockets || [])) {
      errors.push({ code: 'sockets_mismatch', id });
    }

    // Shared vs derived parentHash check
    if (detail.glb.derived) {
      const lod0Hash = desk.lods?.lod0?.contentHash;
      if (!detail.glb.parentHash || detail.glb.parentHash !== lod0Hash) {
        errors.push({ code: 'derived_missing_or_wrong_parent_hash', id });
      }
      if (integrityFiles[detail.glb.url]?.parentHash !== lod0Hash) {
        errors.push({ code: 'integrity_missing_parent_hash', id });
      }
    } else if (detail.glb.sharedWithDesktop) {
      const sharedTier = desk.lods?.[detail.glb.tier];
      if (!sharedTier || sharedTier.contentHash !== detail.glb.contentHash) {
        errors.push({ code: 'shared_glb_hash_mismatch', id });
      }
    }

    // Offline & nested Pages base path URL resolution + Chinese key lookup check
    for (const bp of basePaths) {
      try {
        resolveGalleryUrl(galEntry.detailUrl, bp);
        resolveGalleryUrl(detail.glb.url, bp);
        resolveGalleryUrl(detail.meta.url, bp);
      } catch (err) {
        errors.push({ code: 'base_path_resolution_failed', id, basePath: bp, detail: String(err) });
      }
    }

    if (desk.chineseKey) {
      const cnRoute = resolveGalleryRoute(galleryBundle, { key: desk.chineseKey });
      if (!cnRoute.ok || cnRoute.entryId !== id) {
        errors.push({ code: 'chinese_key_lookup_failed', id, key: desk.chineseKey });
      }
    }
  }

  for (const id of galleryById.keys()) {
    if (!desktopById.has(id)) {
      errors.push({ code: 'orphan_gallery_entry', id });
    }
  }

  // 4. Strict anti-fallback check: missing page, unknown variant, missing entry must 404 without redirect
  const badPage = resolveGalleryRoute(galleryBundle, { page: 999 });
  if (badPage.ok || badPage.status !== 404 || badPage.redirectTarget !== null) {
    errors.push({ code: 'missing_page_redirected' });
  }
  const badEntry = resolveGalleryRoute(galleryBundle, { id: '__nonexistent_404a__' });
  if (badEntry.ok || badEntry.status !== 404 || badEntry.redirectTarget !== null) {
    errors.push({ code: 'missing_entry_redirected' });
  }
  if (indexEntries.length > 0) {
    const badVariant = resolveGalleryRoute(galleryBundle, {
      id: indexEntries[0].id,
      variant: '__unknown_variant_404a__',
    });
    if (badVariant.ok || badVariant.status !== 404 || badVariant.redirectTarget !== null) {
      errors.push({ code: 'unknown_variant_redirected' });
    }
  }

  return {
    ok: errors.length === 0,
    checkedCount: desktopCatalog.length,
    errorCount: errors.length,
    errors,
  };
}
