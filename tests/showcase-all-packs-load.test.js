/**
 * @file tests/showcase-all-packs-load.test.js
 * Regression for "展馆里好多资源包都无法加载":
 * - every enabled manifest pack resolves through the showcase loader path
 *   (`PackSources` glob key + `readDescriptor`) with a matching descriptor;
 * - a built `dist-pages/` (when present) ships every pack loader key and every
 *   lazily imported chunk the bundle references;
 * - a tab left open across a GitHub Pages redeploy (old chunk names deleted)
 *   reloads once onto the new deploy instead of failing every unloaded pack.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import os from 'node:os';

import manifest from '../src/content/packs/manifest.json' with { type: 'json' };
import { GENERATIONS_FILE, carryForwardPagesAssets } from '../scripts/build/carry-forward-pages-assets.mjs';
import { packSource, packSources, readDescriptor } from '../src/core/asset_runtime/PackSources.js';
import {
  STALE_DEPLOY_RELOAD_KEY,
  deployFingerprintFromHtml,
  installStaleDeployRecovery,
  isStaleChunkError,
} from '../src/dev/showcase/StaleDeployRecovery.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist-pages');
const enabled = manifest.packs.filter((p) => p.enabled !== false);

test('every enabled manifest pack has a showcase glob key and a matching descriptor', async () => {
  assert.ok(enabled.length >= 100, `expected the full catalog, got ${enabled.length}`);
  const records = packSources();
  assert.equal(records.length, enabled.length);
  // Mirror of the build-time `import.meta.glob` key set in PackSources.js.
  const globKeys = {};
  for (const r of records) {
    assert.match(r.modulePath, /^\.\/[a-z0-9_/-]+\/index\.js$/, `${r.packId} modulePath outside the pack glob`);
    assert.ok(fs.existsSync(path.join(ROOT, 'src/content/packs', r.modulePath)), `${r.packId} module missing`);
    globKeys['../../content/packs/' + r.modulePath.slice(2)] = () => import(r.resolvedUrl);
  }
  const failures = [];
  let entries = 0;
  for (const r of records) {
    try {
      const pack = await readDescriptor(r, (modulePath, rec) => packSource(modulePath, rec, globKeys));
      assert.ok(pack.entries.length > 0, `${r.packId} has no entries`);
      entries += pack.entries.length;
    } catch (error) {
      failures.push(`${r.packId}: ${error.message}`);
    }
  }
  assert.deepEqual(failures, []);
  assert.ok(entries > 2000, `expected 2000+ entries, got ${entries}`);
});

test('built dist-pages ships every pack loader and every referenced lazy chunk', (t) => {
  const assetsDir = path.join(DIST, 'assets');
  if (!fs.existsSync(path.join(DIST, 'asset-viewer.html'))) {
    t.skip('dist-pages not built (run npm run build:pages)');
    return;
  }
  const files = fs.readdirSync(assetsDir).filter((f) => f.endsWith('.js'));
  const present = new Set(files);
  const missing = new Set();
  const packKeys = new Set();
  for (const f of files) {
    const src = fs.readFileSync(path.join(assetsDir, f), 'utf8');
    for (const m of src.matchAll(/import\(\s*["']\.\/([^"']+\.js)["']\s*\)/g)) {
      if (!present.has(m[1])) missing.add(`${f} -> ${m[1]}`);
    }
    for (const m of src.matchAll(/["']\.\/([A-Za-z0-9_.-]+\.js)["']/g)) {
      if (!present.has(m[1])) missing.add(`${f} -> ${m[1]}`);
    }
    for (const m of src.matchAll(/["']\.\.\/\.\.\/content\/packs\/([a-z0-9_/-]+\/index\.js)["']/g)) packKeys.add('./' + m[1]);
  }
  assert.deepEqual([...missing], [], 'dist-pages references chunks that were not emitted');
  const unbundled = enabled.filter((p) => !packKeys.has(p.modulePath)).map((p) => p.packId);
  assert.deepEqual(unbundled, [], 'pack loaders missing from the built showcase');

  const html = fs.readFileSync(path.join(DIST, 'asset-viewer.html'), 'utf8');
  const indexUrl = /<meta\s+name="cc-catalog-index"\s+content="([^"]+)"/.exec(html)?.[1];
  assert.ok(indexUrl, 'asset-viewer.html lacks the prebuilt catalog index meta');
  const index = JSON.parse(fs.readFileSync(path.join(DIST, indexUrl), 'utf8'));
  const indexed = new Set(index.packs.map((row) => row[0]));
  assert.deepEqual(enabled.map((p) => p.packId).filter((id) => !indexed.has(id)), []);
});

test('stale chunk errors from Chromium, Firefox, and WebKit are recognised', () => {
  assert.ok(isStaleChunkError(new TypeError('Failed to fetch dynamically imported module: https://x/assets/a-1.js')));
  assert.ok(isStaleChunkError(new TypeError('error loading dynamically imported module: https://x/assets/a-1.js')));
  assert.ok(isStaleChunkError(new TypeError('Importing a module script failed.')));
  assert.ok(!isStaleChunkError(new Error('Descriptor mismatch pack_x')));
  assert.ok(!isStaleChunkError(undefined));
});

function deployHtml(entry, hash) {
  return `<!doctype html><meta name="cc-catalog-index" content="./assets/showcase-catalog-index-${hash}.json" />` +
    `<meta name="cc-catalog-hash" content="${hash}" /><script type="module" crossorigin src="./assets/${entry}.js"></script>`;
}

function fakeWindow({ loadedHtml, servedHtml, href = 'https://h.test/repo/asset-viewer.html?pack=p' }) {
  const listeners = new Map();
  const session = new Map();
  const win = {
    reloads: 0,
    location: { href, reload() { win.reloads += 1; } },
    history: { state: null, replaceState(_s, _t, url) { win.location.href = url; } },
    sessionStorage: { getItem: (k) => session.get(k) ?? null, setItem: (k, v) => session.set(k, String(v)) },
    fetch: async () => ({ ok: true, text: async () => servedHtml() }),
    addEventListener: (type, fn) => listeners.set(type, fn),
    removeEventListener: (type) => listeners.delete(type),
    dispatch: (type, payload) => listeners.get(type)?.({ payload }),
    document: {
      baseURI: href,
      querySelectorAll: (sel) => {
        const m = /src="([^"]+)"/.exec(loadedHtml);
        return sel.startsWith('script') && m ? [{ getAttribute: () => m[1] }] : [];
      },
      querySelector: () => {
        const m = /cc-catalog-hash" content="([^"]+)"/.exec(loadedHtml);
        return m ? { getAttribute: () => m[1] } : null;
      },
    },
    session,
  };
  return win;
}

test('deploy fingerprint is stable per deploy and changes across deploys', () => {
  const base = 'https://h.test/repo/asset-viewer.html';
  assert.equal(deployFingerprintFromHtml(deployHtml('assetViewer-A', 'h1'), base), '/repo/assets/assetViewer-A.js|catalog:h1');
  assert.notEqual(
    deployFingerprintFromHtml(deployHtml('assetViewer-A', 'h1'), base),
    deployFingerprintFromHtml(deployHtml('assetViewer-B', 'h2'), base)
  );
});

test('an open tab reloads exactly once onto a newer deploy and keeps the selected exhibit', async () => {
  const win = fakeWindow({ loadedHtml: deployHtml('assetViewer-A', 'h1'), servedHtml: () => deployHtml('assetViewer-B', 'h2') });
  let notified = 0;
  const rec = installStaleDeployRecovery({ win, getAssetId: () => 'c2_sea_vessel_x', onReload: () => { notified += 1; } });
  const err = new TypeError('Failed to fetch dynamically imported module: https://h.test/repo/assets/buildings_rural-old.js');
  const [a, b] = await Promise.all([rec.recover(err), rec.recover(err)]);
  assert.equal(a, true);
  assert.equal(b, true, 'concurrent failures share one recovery');
  assert.equal(win.reloads, 1);
  assert.equal(notified, 1);
  assert.equal(new URL(win.location.href).searchParams.get('asset'), 'c2_sea_vessel_x');
  assert.equal(new URL(win.location.href).searchParams.get('pack'), 'p');
  assert.ok(win.session.get(STALE_DEPLOY_RELOAD_KEY));
  // Same target deploy again (e.g. CDN still serving stale chunks): never loop.
  assert.equal(await rec.recover(err), false);
  assert.equal(win.reloads, 1);
  rec.dispose();
});

test('no reload for the current deploy, unrelated errors, or the dev server', async () => {
  const same = fakeWindow({ loadedHtml: deployHtml('assetViewer-A', 'h1'), servedHtml: () => deployHtml('assetViewer-A', 'h1') });
  const recSame = installStaleDeployRecovery({ win: same });
  assert.equal(await recSame.recover(new TypeError('Failed to fetch dynamically imported module: x')), false);
  assert.equal(await recSame.recover(new Error('Descriptor mismatch pack_x')), false);
  assert.equal(same.reloads, 0);

  const dev = fakeWindow({
    loadedHtml: '<script type="module" src="/src/dev/assetViewerApp.js"></script>',
    servedHtml: () => deployHtml('assetViewer-B', 'h2'),
  });
  assert.equal(await installStaleDeployRecovery({ win: dev }).recover(), false);
  assert.equal(dev.reloads, 0);
});

test('vite:preloadError from any lazy chunk triggers the guarded recovery', async () => {
  const win = fakeWindow({ loadedHtml: deployHtml('assetViewer-A', 'h1'), servedHtml: () => deployHtml('assetViewer-C', 'h3') });
  installStaleDeployRecovery({ win });
  win.dispatch('vite:preloadError', new TypeError('Failed to fetch dynamically imported module: x'));
  await new Promise((r) => setTimeout(r, 0));
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(win.reloads, 1);
});

test('carry-forward keeps the last deploys\' chunks for open tabs and prunes older ones', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pages-carry-'));
  const write = (dir, files) => {
    fs.mkdirSync(path.join(dir, 'assets'), { recursive: true });
    for (const f of files) fs.writeFileSync(path.join(dir, 'assets', f), f);
  };
  try {
    let prev = path.join(tmp, 'deploy0');
    write(prev, ['shared.js', 'pack-old0.js']);
    for (let i = 1; i <= 5; i += 1) {
      const out = path.join(tmp, `deploy${i}`);
      write(out, ['shared.js', `pack-old${i}.js`]);
      const { generation } = carryForwardPagesAssets({ previousDir: prev, outDir: out, keep: 3 });
      assert.equal(generation, i);
      prev = out;
    }
    const kept = fs.readdirSync(path.join(prev, 'assets')).filter((f) => f !== GENERATIONS_FILE).sort();
    assert.deepEqual(kept, ['pack-old2.js', 'pack-old3.js', 'pack-old4.js', 'pack-old5.js', 'shared.js']);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
