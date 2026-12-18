/**
 * @file src/dev/showcase/StaleDeployRecovery.js
 * Recovers an open showcase tab after a GitHub Pages redeploy.
 *
 * Every `build:pages` deploy replaces the content-hashed `assets/*.js` chunks.
 * A tab (or a max-age cached `asset-viewer.html`) from the previous deploy still
 * points its lazy pack loaders at chunk names that no longer exist, so every
 * not-yet-loaded pack fails with `Failed to fetch dynamically imported module`
 * and the viewer shows `素材包未加载 …` for most packs.
 *
 * Recovery is one guarded reload: only when the freshly fetched HTML proves a
 * newer deploy exists, at most once per target deploy, and keeping the current
 * selection in `?asset=` so the user lands back on the same exhibit.
 */

const STALE_CHUNK_PATTERNS = Object.freeze([
  /Failed to fetch dynamically imported module/i, // Chromium
  /error loading dynamically imported module/i, // Firefox
  /Importing a module script failed/i, // Safari / WebKit
  /Unable to preload CSS/i, // Vite preload helper
]);

export const STALE_DEPLOY_RELOAD_KEY = 'cc-showcase-stale-deploy-reload';

export function isStaleChunkError(error) {
  const text = String(error?.message ?? error ?? '');
  return STALE_CHUNK_PATTERNS.some((re) => re.test(text));
}

/**
 * Deploy fingerprint of an HTML document: its module entry scripts plus the
 * content-hashed catalog index. Both change on every `build:pages` deploy.
 *
 * @param {string} html
 * @param {string} baseHref
 */
export function deployFingerprintFromHtml(html, baseHref) {
  const parts = [];
  const scriptRe = /<script\b[^>]*\btype=["']module["'][^>]*\bsrc=["']([^"']+)["']/gi;
  for (let m = scriptRe.exec(html); m; m = scriptRe.exec(html)) {
    parts.push(new URL(m[1], baseHref).pathname);
  }
  const hash = /<meta\s+name=["']cc-catalog-hash["']\s+content=["']([^"']*)["']/i.exec(html);
  if (hash) parts.push(`catalog:${hash[1]}`);
  return parts.sort().join('|');
}

export function deployFingerprintFromDocument(doc = document) {
  const parts = [];
  for (const el of doc.querySelectorAll('script[type="module"][src]')) {
    parts.push(new URL(el.getAttribute('src'), doc.baseURI).pathname);
  }
  const hash = doc.querySelector('meta[name="cc-catalog-hash"]')?.getAttribute('content');
  if (hash) parts.push(`catalog:${hash}`);
  return parts.sort().join('|');
}

/**
 * @param {object} options
 * @param {() => (string|null|undefined)} [options.getAssetId] Current exhibit id to restore after reload.
 * @param {() => void} [options.onReload] Called right before the reload (e.g. to show a status message).
 * @param {Window} [options.win]
 * @returns {{ recover: (error?: unknown) => Promise<boolean>, dispose: () => void }}
 */
export function installStaleDeployRecovery({ getAssetId, onReload, win = globalThis.window } = {}) {
  let inflight = null;

  async function checkAndReload() {
    const doc = win.document;
    const current = deployFingerprintFromDocument(doc);
    // Dev server pages have no hashed entry chunk, so there is nothing to recover.
    if (!current.includes('/assets/')) return false;
    let fresh;
    try {
      const resp = await win.fetch(win.location.href, { cache: 'no-store', credentials: 'same-origin' });
      if (!resp.ok) return false;
      fresh = deployFingerprintFromHtml(await resp.text(), win.location.href);
    } catch {
      return false; // Offline or transient: keep the page and its error banner.
    }
    if (!fresh || fresh === current) return false;
    let storage = null;
    try {
      storage = win.sessionStorage;
    } catch {}
    if (storage?.getItem(STALE_DEPLOY_RELOAD_KEY) === fresh) return false; // Already reloaded once for this deploy.
    storage?.setItem(STALE_DEPLOY_RELOAD_KEY, fresh);
    try {
      const assetId = getAssetId?.();
      if (assetId) {
        const url = new URL(win.location.href);
        url.searchParams.set('asset', assetId);
        win.history.replaceState(win.history.state, '', url.toString());
      }
    } catch {}
    onReload?.();
    win.location.reload();
    return true;
  }

  function recover(error) {
    if (error !== undefined && !isStaleChunkError(error)) return Promise.resolve(false);
    inflight ??= checkAndReload().finally(() => {
      inflight = null;
    });
    return inflight;
  }

  // Vite's preload helper reports failed lazy chunks (packs and preview modules) here.
  const onPreloadError = () => {
    void recover();
  };
  win.addEventListener('vite:preloadError', onPreloadError);
  return {
    recover,
    dispose: () => win.removeEventListener('vite:preloadError', onPreloadError),
  };
}
