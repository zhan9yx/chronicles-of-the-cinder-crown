/**
 * @file scripts/export/lib/web-lod.mjs
 * Seat 404A: Web gallery LOD selection, shared-vs-derived parentHash policy,
 * root-relative URL resolution (offline & nested Pages base paths, UTF-8/Chinese keys),
 * and separate index vs first-item traffic budget accounting.
 */

import crypto from 'node:crypto';

export const WEB_LOD_VERSION = '404a.1';

export const DEFAULT_WEB_BUDGET = Object.freeze({
  maxIndexBytes: 256 * 1024,
  maxFirstItemBytes: 1536 * 1024,
  maxWebTriangles: 48000,
  preferredDesktopLod: 'lod1',
  fallbackDesktopLod: 'lod2',
});

const EAGER_RAW_PACK_RE = /(?:^|\/)src\/content\/packs(?:\/|$)/i;
const ABSOLUTE_SCHEME_RE = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;

export function sha256Hex(input) {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : Buffer.from(input);
  return crypto.createHash('sha256').update(buf).digest('hex');
}

export function isRootRelativeUrl(url) {
  if (typeof url !== 'string' || url.length === 0) return false;
  if (url.startsWith('/') || url.startsWith('\\')) return false;
  if (ABSOLUTE_SCHEME_RE.test(url)) return false;
  if (url.includes('..') || url.includes('\0')) return false;
  if (EAGER_RAW_PACK_RE.test(url)) return false;
  return true;
}

/**
 * Resolve a root-relative gallery path against either offline `./` or a nested
 * Pages base path (e.g. `/chronicles/gallery/`), safely encoding UTF-8 / Chinese
 * path segments without corrupting slashes.
 */
export function resolveGalleryUrl(relativePath, basePath = './') {
  if (!isRootRelativeUrl(relativePath)) {
    throw new Error(`Invalid non-root-relative or forbidden gallery path: ${String(relativePath)}`);
  }
  const cleanRel = relativePath.replace(/^\.\//, '');
  const encodedRel = cleanRel
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');

  if (!basePath || basePath === '.' || basePath === './') {
    return `./${encodedRel}`;
  }
  const normalizedBase = String(basePath).endsWith('/') ? String(basePath) : `${String(basePath)}/`;
  return `${normalizedBase}${encodedRel}`;
}

/**
 * Select the web GLB & meta descriptor for a desktop baked entry.
 * Priority:
 *   1. Share desktop low-tier GLB (lod1/lod2) + meta directly when within budget.
 *   2. Emit a web derivative carrying `parentHash` pointing to desktop LOD0 hash.
 */
export function selectWebAsset(desktopEntry, budget = DEFAULT_WEB_BUDGET) {
  if (!desktopEntry || typeof desktopEntry !== 'object' || !desktopEntry.id) {
    throw new Error('selectWebAsset requires a desktopEntry with canonical id');
  }
  const cfg = { ...DEFAULT_WEB_BUDGET, ...(budget || {}) };
  const lods = desktopEntry.lods || {};
  const metaUrl = desktopEntry.metaUrl || `meta/${desktopEntry.id}.meta.json`;
  const metaHash = desktopEntry.metaHash || sha256Hex(JSON.stringify({
    id: desktopEntry.id,
    parts: desktopEntry.parts || [],
    actions: desktopEntry.actions || [],
    sockets: desktopEntry.sockets || [],
  }));

  if (!isRootRelativeUrl(metaUrl)) {
    throw new Error(`Forbidden metaUrl for ${desktopEntry.id}: ${metaUrl}`);
  }

  // Prefer shared desktop low-tier GLB (lod1, then lod2) if within web budget
  for (const tier of [cfg.preferredDesktopLod, cfg.fallbackDesktopLod]) {
    const candidate = lods[tier];
    if (!candidate || !candidate.glbUrl || !candidate.contentHash) continue;
    if (!isRootRelativeUrl(candidate.glbUrl)) {
      throw new Error(`Forbidden glbUrl for ${desktopEntry.id}: ${candidate.glbUrl}`);
    }
    const withinBytes = Number(candidate.bytes || 0) <= cfg.maxFirstItemBytes;
    const withinTris = Number(candidate.triangles || 0) <= cfg.maxWebTriangles;
    if (withinBytes && withinTris) {
      return {
        id: desktopEntry.id,
        tier,
        sharedWithDesktop: true,
        derived: false,
        parentHash: null,
        glbUrl: candidate.glbUrl,
        contentHash: candidate.contentHash,
        bytes: Number(candidate.bytes || 0),
        triangles: Number(candidate.triangles || 0),
        metaUrl,
        metaHash,
      };
    }
  }

  // Fallback: derive a web-specific GLB with mandatory parentHash referencing desktop LOD0
  const lod0 = lods.lod0;
  if (!lod0 || !lod0.contentHash) {
    throw new Error(`Desktop entry ${desktopEntry.id} missing lod0.contentHash for web derivation`);
  }
  const derivedBytes = Math.min(
    cfg.maxFirstItemBytes,
    Math.max(1024, Math.round(Number(lod0.bytes || 200000) * 0.25))
  );
  const derivedTriangles = Math.min(
    cfg.maxWebTriangles,
    Math.max(500, Math.round(Number(lod0.triangles || 120000) * 0.25))
  );
  const derivedUrl = `web_derived/${desktopEntry.id}.web.glb`;
  const derivedHash = sha256Hex(`web-derived:${desktopEntry.id}:${lod0.contentHash}:${derivedTriangles}:${derivedBytes}`);

  return {
    id: desktopEntry.id,
    tier: 'web_derived',
    sharedWithDesktop: false,
    derived: true,
    derivedFromLod: 'lod0',
    parentHash: lod0.contentHash,
    glbUrl: derivedUrl,
    contentHash: derivedHash,
    bytes: derivedBytes,
    triangles: derivedTriangles,
    metaUrl,
    metaHash,
  };
}

/**
 * Meter index traffic and first-item traffic separately against web budget.
 */
export function computeTrafficBudget(indexBytes, firstItemBytes, budget = DEFAULT_WEB_BUDGET) {
  const cfg = { ...DEFAULT_WEB_BUDGET, ...(budget || {}) };
  const idx = Math.max(0, Math.round(Number(indexBytes || 0)));
  const first = Math.max(0, Math.round(Number(firstItemBytes || 0)));
  const indexWithinBudget = idx <= cfg.maxIndexBytes;
  const firstItemWithinBudget = first <= cfg.maxFirstItemBytes;
  return {
    ok: indexWithinBudget && firstItemWithinBudget,
    indexBytes: idx,
    maxIndexBytes: cfg.maxIndexBytes,
    indexWithinBudget,
    firstItemBytes: first,
    maxFirstItemBytes: cfg.maxFirstItemBytes,
    firstItemWithinBudget,
    totalInitialBytes: idx + first,
  };
}
