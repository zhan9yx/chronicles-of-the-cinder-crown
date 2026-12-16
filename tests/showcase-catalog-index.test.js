/**
 * @file tests/showcase-catalog-index.test.js
 * Focused verification suite for GitHub Pages showcase indexing, lazy pack
 * loading, virtualized list rendering, on-demand 3D rendering/shadow updates,
 * CacheStorage hygiene, AnnotationStore index invalidation, and text hygiene.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import {
  buildCatalogIndex,
  buildChronicleAndPortalIndexes,
  computePackContentSignature,
  encodeCatalogIndex,
  showcaseIndexesPlugin,
} from '../scripts/build/showcase-index.mjs';
import {
  decodeCatalogIndex,
  readCatalogIndexMeta,
} from '../src/dev/showcase/CatalogIndexClient.js';
import { VirtualAssetList } from '../src/dev/showcase/VirtualAssetList.js';
import {
  ShowcaseCacheManager,
  deepDisposeGpuEntry,
  estimateConvertedBytes,
} from '../src/dev/showcase/ShowcaseCacheManager.js';
import { AnnotationStore } from '../src/dev/showcase/AnnotationStore.js';
import {
  AUDIT_12_PRESET,
  AssetMuseumViewer,
  convertHandleToThreeGroup,
  filterCatalogItems,
} from '../src/dev/assetViewerApp.js';
import { packSources, readDescriptor, selectSources } from '../src/core/asset_runtime/PackSources.js';
import { validateTextHygiene } from '../src/contracts/validators.js';
import { scanSourceForCopyAndIp } from '../scripts/engineering/check-copy-and-ip.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

function makeMemoryStorage() {
  const map = new Map();
  return {
    get length() {
      return map.size;
    },
    key(i) {
      return Array.from(map.keys())[i] ?? null;
    },
    getItem(k) {
      return map.has(k) ? map.get(k) : null;
    },
    setItem(k, v) {
      map.set(String(k), String(v));
    },
    removeItem(k) {
      map.delete(String(k));
    },
  };
}

function makeFakeElement(tag, ownerDocument) {
  const classes = new Set();
  const attrs = new Map();
  const listeners = new Map();
  const el = {
    tagName: tag.toUpperCase(),
    ownerDocument,
    parentNode: null,
    children: [],
    style: {},
    dataset: {},
    hidden: false,
    tabIndex: 0,
    type: '',
    textContent: '',
    title: '',
    scrollTop: 0,
    clientHeight: 520,
    get className() {
      return Array.from(classes).join(' ');
    },
    set className(val) {
      classes.clear();
      for (const part of String(val || '').split(/\s+/).filter(Boolean)) {
        classes.add(part);
      }
    },
    classList: {
      add(...names) {
        for (const n of names) classes.add(n);
      },
      remove(...names) {
        for (const n of names) classes.delete(n);
      },
      toggle(name, force) {
        if (force === undefined) {
          if (classes.has(name)) {
            classes.delete(name);
            return false;
          }
          classes.add(name);
          return true;
        }
        if (force) classes.add(name);
        else classes.delete(name);
        return Boolean(force);
      },
      contains(name) {
        return classes.has(name);
      },
    },
    set innerHTML(val) {
      if (val === '') {
        for (const child of el.children) child.parentNode = null;
        el.children = [];
      }
    },
    appendChild(child) {
      child.parentNode = el;
      el.children.push(child);
      return child;
    },
    setAttribute(k, v) {
      attrs.set(k, String(v));
    },
    getAttribute(k) {
      return attrs.has(k) ? attrs.get(k) : null;
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      listeners.get(type)?.delete(fn);
    },
    dispatchEvent(event) {
      const set = listeners.get(event.type);
      if (!set) return;
      for (const fn of set) fn(event);
    },
    contains(other) {
      let cur = other;
      while (cur) {
        if (cur === el) return true;
        cur = cur.parentNode;
      }
      return false;
    },
    closest(selector) {
      let cur = el;
      while (cur) {
        if (selector === '.asset-item' && cur.classList.contains('asset-item')) return cur;
        cur = cur.parentNode;
      }
      return null;
    },
    getBoundingClientRect() {
      return { height: 44, width: 256, top: 0, left: 0 };
    },
    focus() {
      ownerDocument.activeElement = el;
    },
  };
  return el;
}

function makeFakeDocument() {
  const doc = {
    activeElement: null,
    createElement(tag) {
      return makeFakeElement(tag, doc);
    },
  };
  return doc;
}

test('CatalogIndex encode/decode round-trip, determinism, and onlyPack filtering', () => {
  const samplePacks = [
    {
      packId: 'pack_a',
      domain: 'buildings_civic',
      entries: [
        { id: 'a_1', name: '钟楼', nameEn: 'Clock Tower', category: 'building', tier: 2, hasBakedAO: true, hasBuildVisual: true, tags: ['stone', 'tower'] },
        { id: 'a_2', name: '', nameEn: '', category: 'prop', tier: 0, hasBakedAO: false, hasBuildVisual: false, tags: [] },
      ],
    },
    {
      packId: 'pack_b',
      domain: 'flora',
      entries: [
        { id: 'b_1', name: '白桦', nameEn: 'Birch', category: 'flora', tier: 1, hasBakedAO: true, hasBuildVisual: true, tags: ['tree', 'stone'] },
      ],
    },
  ];

  const enc1 = encodeCatalogIndex(samplePacks, { probed: true });
  const enc2 = encodeCatalogIndex(samplePacks, { probed: true });
  assert.equal(enc1.json, enc2.json, 'Encoded catalog index must be deterministic');
  assert.equal(enc1.hash, enc2.hash);
  assert.equal(enc1.stats.packCount, 2);
  assert.equal(enc1.stats.entryCount, 3);
  assert.equal(enc1.stats.v3Count, 1);
  assert.equal(enc1.stats.v2Count, 1);
  assert.equal(enc1.stats.v1Count, 1);

  const parsed = JSON.parse(enc1.json);
  const fullManifest = [
    { packId: 'pack_a', domain: 'buildings_civic', modulePath: './a/index.js', enabled: true },
    { packId: 'pack_b', domain: 'flora', modulePath: './b/index.js', enabled: true },
  ];
  const decodedAll = decodeCatalogIndex(parsed, fullManifest);
  assert.equal(decodedAll.probed, true);
  assert.equal(decodedAll.matchedPackCount, 2);
  assert.equal(decodedAll.items.length, 3);
  assert.equal(decodedAll.items[0].craftTier, 'v3_mastercraft');
  assert.equal(decodedAll.items[0]._hydrated, false);
  assert.equal(decodedAll.items[0].pack, null);
  assert.equal(decodedAll.items[0].entry.name, '钟楼');
  assert.deepEqual(decodedAll.items[0].entry.tags, ['stone', 'tower']);
  assert.ok(decodedAll.items[0].searchText.includes('clock tower'));
  assert.equal(decodedAll.items[1].entry.name, 'a_2');
  assert.equal(decodedAll.items[1].hasBuildVisual, false);
  assert.equal(decodedAll.items[2].craftTier, 'v2_sculpted');

  // onlyPack narrows decoded items without altering the full index artifact
  const decodedOnlyB = decodeCatalogIndex(parsed, [fullManifest[1]]);
  assert.equal(decodedOnlyB.matchedPackCount, 1);
  assert.equal(decodedOnlyB.items.length, 1);
  assert.equal(decodedOnlyB.items[0].entry.id, 'b_1');

  // readCatalogIndexMeta reads both meta tags
  const mockDoc = {
    querySelector(sel) {
      if (sel === 'meta[name="cc-catalog-index"]') return { getAttribute: () => './assets/showcase-catalog-index-abc123.json' };
      if (sel === 'meta[name="cc-catalog-hash"]') return { getAttribute: () => 'abc123' };
      return null;
    },
  };
  assert.deepEqual(readCatalogIndexMeta(mockDoc), {
    url: './assets/showcase-catalog-index-abc123.json',
    hash: 'abc123',
  });
});

test('computePackContentSignature invalidates on transitive relative import edits', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-sig-test-'));
  try {
    const packDir = path.join(tmpDir, 'src/content/packs/demo');
    fs.mkdirSync(packDir, { recursive: true });
    const entryFile = path.join(packDir, 'index.js');
    const helperFile = path.join(packDir, 'helper.js');
    fs.writeFileSync(helperFile, 'export const VAL = 1;\n', 'utf8');
    fs.writeFileSync(entryFile, "import { VAL } from './helper.js';\nexport const x = VAL;\n", 'utf8');

    const rec = { packId: 'pack_demo', domain: 'flora', modulePath: './demo/index.js', packVersion: '1.0.0' };
    const sig1 = computePackContentSignature(tmpDir, rec, new Map(), 'gen1');
    const sig2 = computePackContentSignature(tmpDir, rec, new Map(), 'gen1');
    assert.equal(sig1.hash, sig2.hash);

    fs.writeFileSync(helperFile, 'export const VAL = 2;\n', 'utf8');
    const sig3 = computePackContentSignature(tmpDir, rec, new Map(), 'gen1');
    assert.notEqual(sig1.hash, sig3.hash, 'Signature must change when a transitive helper file changes');

    const sig4 = computePackContentSignature(tmpDir, rec, new Map(), 'gen2');
    assert.notEqual(sig3.hash, sig4.hash, 'Signature must change when generator hash changes');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('buildCatalogIndex matches real pack descriptor, caches on disk, and buildChronicleAndPortalIndexes emits valid counts', async () => {
  const tmpCache = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-idx-cache-'));
  try {
    const packId = 'pack_c12_quest_bespoke_props';
    const [rec] = selectSources(packSources(), packId);
    const realPack = await readDescriptor(rec);

    const cold = await buildCatalogIndex({ root: REPO_ROOT, cacheDir: tmpCache, onlyPack: packId, workerCount: 1 });
    assert.equal(cold.cacheMisses, 1);
    assert.equal(cold.cacheHits, 0);
    assert.equal(cold.stats.packCount, 1);
    assert.equal(cold.stats.entryCount, realPack.entries.length);

    const warm = await buildCatalogIndex({ root: REPO_ROOT, cacheDir: tmpCache, onlyPack: packId, workerCount: 1 });
    assert.equal(warm.cacheHits, 1);
    assert.equal(warm.cacheMisses, 0);
    assert.equal(warm.json, cold.json);

    const decoded = decodeCatalogIndex(cold.payload, [rec]);
    assert.deepEqual(
      decoded.items.map((it) => it.entry.id),
      realPack.entries.map((e) => e.id)
    );

    // Chronicle and portal indexes
    const cp = buildChronicleAndPortalIndexes({ root: REPO_ROOT, catalogStats: cold.stats });
    assert.ok(cp.portalMetrics.storyCount >= 1);
    assert.ok(cp.portalMetrics.codexCount >= 100);
    assert.ok(cp.portalMetrics.worldBibleCount >= 1);
    assert.equal(cp.portalMetrics.entryCount, realPack.entries.length);
    assert.equal(cp.chroniclePayload.stories.length, cp.portalMetrics.storyCount);
    assert.equal(cp.chroniclePayload.codexCount, cp.portalMetrics.codexCount);

    // Plugin generateBundle emits hashed catalog JSON and injects tags into HTML assets
    const plugin = showcaseIndexesPlugin({ cacheDir: tmpCache, onlyPack: packId, workerCount: 1 });
    plugin.configResolved({ root: REPO_ROOT, command: 'build' });
    const emitted = [];
    const bundle = {
      'asset-viewer.html': { type: 'asset', source: '<html><head></head><body></body></html>' },
      'preview-portal.html': { type: 'asset', source: '<html><head></head><body></body></html>' },
      'world-chronicle.html': { type: 'asset', source: '<html><head></head><body></body></html>' },
    };
    await plugin.generateBundle.call(
      { emitFile: (f) => emitted.push(f) },
      {},
      bundle
    );
    const catAsset = emitted.find((f) => f.fileName.startsWith('assets/showcase-catalog-index-'));
    assert.ok(catAsset, 'Must emit hashed showcase-catalog-index JSON asset');
    assert.ok(bundle['asset-viewer.html'].source.includes(`meta name="cc-catalog-index" content="./${catAsset.fileName}"`));
    assert.ok(bundle['asset-viewer.html'].source.includes(`rel="preload" href="./${catAsset.fileName}" as="fetch"`));
    assert.ok(bundle['preview-portal.html'].source.includes('id="cc-portal-metrics"'));
    assert.ok(
      bundle['world-chronicle.html'].source.includes('id="cc-chronicle-index"') ||
        bundle['world-chronicle.html'].source.includes('name="cc-chronicle-index"')
    );
  } finally {
    fs.rmSync(tmpCache, { recursive: true, force: true });
  }
});

test('VirtualAssetList bounds rendered DOM rows for 3,500 items, recycles pool, supports scrollToIndex & badges', () => {
  const doc = makeFakeDocument();
  const container = doc.createElement('div');
  container.clientHeight = 460;

  const items = [];
  for (let i = 0; i < 3500; i += 1) {
    items.push({
      packId: `pack_${i % 100}`,
      domain: i % 2 === 0 ? 'buildings_civic' : 'flora',
      craftTier: i % 3 === 0 ? 'v3_mastercraft' : 'v1_legacy',
      entry: { id: `asset_${i}`, name: `展品 ${i}` },
      searchText: `展品 ${i} asset_${i} pack_${i % 100}`,
    });
  }

  const selected = [];
  const list = new VirtualAssetList(container, {
    overscan: 6,
    formatRow: (item, idx) => ({
      assetId: item.entry.id,
      name: item.entry.name,
      auditLabel: '',
      tierClass: item.craftTier === 'v3_mastercraft' ? 'tier-pill--v2' : 'tier-pill--v1',
      tierLabel: item.craftTier === 'v3_mastercraft' ? 'v3' : 'v1',
      domainLabel: item.domain,
      metaSub: `${item.packId} | ${item.entry.id}`,
      annotationOpen: idx === 2500 ? 2 : 0,
      annotationDispatched: idx === 2501 ? 1 : 0,
    }),
    onSelect: (idx) => selected.push(idx),
  });

  list.setItems(items, { activeIndex: 0 });
  const r0 = list.getRenderedRange();
  assert.ok(r0.renderedCount > 0 && r0.renderedCount <= 35, `Expected <= 35 rendered rows, got ${r0.renderedCount}`);
  assert.ok(r0.poolSize <= 35);

  list.scrollToIndex(2500, { block: 'center' });
  const r1 = list.getRenderedRange();
  assert.ok(r1.start <= 2500 && r1.end >= 2500, `Expected index 2500 inside [${r1.start}, ${r1.end}]`);
  assert.ok(r1.renderedCount <= 35);
  assert.ok(r1.poolSize <= 35, 'Pool must recycle existing DOM nodes rather than grow unbounded');

  const slot2500 = list._pool.find((s) => !s.el.hidden && s.el.dataset.idx === '2500');
  assert.ok(slot2500, 'Row 2500 should be mounted in pool');
  assert.equal(slot2500.annBadge.hidden, false);
  assert.equal(slot2500.annBadge.textContent, '2');
  assert.ok(slot2500.annBadge.className.includes('ann-badge--open'));

  const slot2501 = list._pool.find((s) => !s.el.hidden && s.el.dataset.idx === '2501');
  assert.equal(slot2501.annBadge.hidden, false);
  assert.equal(slot2501.annBadge.textContent, '1');
  assert.ok(slot2501.annBadge.className.includes('ann-badge--dispatched'));

  // Delegated click works on recycled row
  container.dispatchEvent({ type: 'click', target: slot2500.name });
  assert.deepEqual(selected, [2500]);

  // Shrinking from 3,500 items down to 42 while scrolled far past row 42 must clamp without throwing
  assert.doesNotThrow(() => list.setItems(items.slice(0, 42)));
  const rShrunk = list.getRenderedRange();
  assert.ok(rShrunk.start >= 0 && rShrunk.end >= rShrunk.start && rShrunk.end < 42);
  assert.ok(rShrunk.renderedCount >= 1);
  // Also guard when collapsed (clientHeight === 0) and scrolled past end of a 1-item list
  container.clientHeight = 0;
  container.scrollTop = 99999;
  assert.doesNotThrow(() => list.setItems(items.slice(0, 1)));
  assert.equal(list.getRenderedRange().renderedCount, 1);
  container.clientHeight = 460;

  // Empty state hides all pooled rows
  list.setItems([], { emptyMessage: '空列表' });
  assert.equal(list.getRenderedRange().renderedCount, 0);
  assert.equal(list.emptyEl.hidden, false);
  assert.equal(list.emptyEl.textContent, '空列表');
  assert.ok(list._pool.every((s) => s.el.hidden));

  // Filter benchmark on 3,500 items
  const audit12Items = AUDIT_12_PRESET.map((spec) => ({
    packId: spec.packId,
    domain: 'buildings_civic',
    craftTier: 'v3_mastercraft',
    entry: { id: spec.id, name: spec.nameZh },
    searchText: `${spec.nameZh} ${spec.id} ${spec.packId}`.toLowerCase(),
  }));
  const t0 = performance.now();
  const hits = filterCatalogItems(items, { domain: 'buildings_civic', searchQuery: 'asset_250' });
  const filterMs = performance.now() - t0;
  assert.ok(hits.length > 0 && hits.every((x) => x.entry.id.includes('asset_250')));
  assert.ok(filterMs < 50, `Expected fast filter on 3,500 items (got ${filterMs.toFixed(2)} ms)`);
  const a12 = filterCatalogItems(items, { audit12Mode: true, audit12Items });
  assert.equal(a12.length, 12);

  list.dispose();
});

test('AssetMuseumViewer on-demand rAF, shadow dirty tracking, hidden pause, and rapid-selection cancellation', async () => {
  let nextRafId = 1;
  const rafQueue = new Map();
  const origRaf = globalThis.requestAnimationFrame;
  const origCancel = globalThis.cancelAnimationFrame;
  globalThis.requestAnimationFrame = (cb) => {
    const id = nextRafId++;
    rafQueue.set(id, cb);
    return id;
  };
  globalThis.cancelAnimationFrame = (id) => {
    rafQueue.delete(id);
  };
  const flushRaf = () => {
    const entries = Array.from(rafQueue.entries());
    rafQueue.clear();
    for (const [, cb] of entries) cb();
  };

  try {
    let renderCalls = 0;
    let shadowUpdates = 0;
    const renderer = {
      shadowMap: {
        autoUpdate: false,
        _needs: false,
        get needsUpdate() {
          return this._needs;
        },
        set needsUpdate(v) {
          this._needs = Boolean(v);
          if (v) shadowUpdates += 1;
        },
      },
      render() {
        renderCalls += 1;
        this.shadowMap._needs = false;
      },
    };
    const viewer = Object.assign(Object.create(AssetMuseumViewer.prototype), {
      renderer,
      scene: new THREE.Scene(),
      camera: new THREE.PerspectiveCamera(42, 16 / 9, 0.04, 100),
      target: new THREE.Vector3(),
      turntableGroup: new THREE.Group(),
      yaw: 0,
      pitch: 0.3,
      distance: 5,
      autoSpin: false,
      paused: false,
      lightPresetIdx: 0,
      surfaceTime: 0,
      clipTime: 0,
      lastTick: performance.now(),
      _isHidden: false,
      _contextLost: false,
      _rafId: 0,
      _needsRender: false,
      _needsShadowUpdate: false,
      activeBuiltHandle: {},
      activeConverted: { hasAnimatedSurfaces: false, hasAnimatedShadowCasters: false, group: new THREE.Group() },
      loadedPacks: new Map(),
      _packLoadPromises: new Map(),
      _selectionToken: 0,
      _setStatus() {},
    });

    // 1. Static asset + spin=0: renders once on requestRender and stops scheduling rAF
    viewer.requestRender({ shadow: true });
    assert.equal(rafQueue.size, 1);
    flushRaf();
    assert.equal(renderCalls, 1);
    assert.equal(shadowUpdates, 1);
    assert.equal(rafQueue.size, 0, 'Static idle viewer must schedule 0 follow-up rAF frames');
    assert.equal(viewer.isRenderLoopActive(), false);

    // 2. Orbit camera (no shadow dirty): renders once with 0 shadow map rebuilds
    viewer.yaw += 0.25;
    viewer.requestRender();
    flushRaf();
    assert.equal(renderCalls, 2);
    assert.equal(shadowUpdates, 1, 'Camera orbit must NOT re-render shadow map');
    assert.equal(rafQueue.size, 0);

    // 3. Animated surfaces keep rAF running; pausing stops it
    viewer.activeConverted.hasAnimatedSurfaces = true;
    viewer.activeConverted.updateSurfaces = () => {};
    viewer.requestRender();
    flushRaf();
    assert.equal(renderCalls, 3);
    assert.equal(rafQueue.size, 1);
    viewer.paused = true;
    flushRaf();
    assert.equal(rafQueue.size, 0, 'Pausing animated surface must stop rAF loop');

    // 4. Hidden tab suppresses scheduling and cancels pending frame
    viewer.paused = false;
    viewer.requestRender();
    assert.equal(rafQueue.size, 1);
    viewer._isHidden = true;
    viewer._cancelScheduledFrame();
    assert.equal(rafQueue.size, 0);
    viewer.requestRender();
    assert.equal(rafQueue.size, 0, 'Hidden tab must never schedule rAF');

    // 5. Rapid selection cancellation discards stale lazy-loaded pack
    let resolveA;
    let resolveB;
    const renderedIds = [];
    viewer._isHidden = false;
    viewer._ensureItemHydrated = (item) =>
      new Promise((resolve) => {
        if (item.packId === 'pack_a') resolveA = () => { item._hydrated = true; resolve(item); };
        else resolveB = () => { item._hydrated = true; resolve(item); };
      });
    viewer._renderHydratedEntry = (item) => {
      renderedIds.push(item.entry.id);
      return true;
    };

    const itemA = { packId: 'pack_a', entry: { id: 'a1', name: 'A' }, _hydrated: false };
    const itemB = { packId: 'pack_b', entry: { id: 'b1', name: 'B' }, _hydrated: false };
    const pA = viewer._renderEntry(itemA);
    const pB = viewer._renderEntry(itemB);
    // Allow initial setTimeout(0) yields to run
    await new Promise((r) => setTimeout(r, 15));
    resolveB();
    await pB;
    if (resolveA) resolveA();
    await pA;
    assert.deepEqual(renderedIds, ['b1'], 'Stale pack A load must never overwrite newer selection B');
  } finally {
    if (origRaf === undefined) delete globalThis.requestAnimationFrame;
    else globalThis.requestAnimationFrame = origRaf;
    if (origCancel === undefined) delete globalThis.cancelAnimationFrame;
    else globalThis.cancelAnimationFrame = origCancel;
  }
});

test('ShowcaseCacheManager CacheStorage hit/prune, InstancedMesh byte estimation/disposal, and material dedupe', async () => {
  // 1. Mock CacheStorage
  const buckets = new Map();
  const makeBucket = () => {
    const entries = new Map();
    return {
      async match(url) {
        const val = entries.get(String(url));
        return val ? val.clone() : undefined;
      },
      async put(url, resp) {
        entries.set(String(url), resp.clone());
      },
      async keys() {
        return Array.from(entries.keys()).map((url) => ({ url }));
      },
      async delete(req) {
        return entries.delete(String(req?.url ?? req));
      },
    };
  };
  const origCaches = globalThis.caches;
  const origFetch = globalThis.fetch;
  globalThis.caches = {
    async keys() {
      return Array.from(buckets.keys());
    },
    async open(name) {
      if (!buckets.has(name)) buckets.set(name, makeBucket());
      return buckets.get(name);
    },
    async delete(name) {
      return buckets.delete(name);
    },
  };
  let fetchCount = 0;
  globalThis.fetch = async (url) => {
    fetchCount += 1;
    const body = JSON.stringify({ ok: true, url });
    return new Response(body, { status: 200, headers: { 'Content-Type': 'application/json' } });
  };

  try {
    const cache = new ShowcaseCacheManager({ storage: makeMemoryStorage() });
    const url1 = 'https://example.test/assets/showcase-catalog-index-aaa111.json';
    const url2 = 'https://example.test/assets/showcase-catalog-index-bbb222.json';
    const d1 = await cache.fetchCachedJson(url1, { prunePrefix: 'showcase-catalog-index-' });
    assert.equal(d1.url, url1);
    assert.equal(fetchCount, 1);

    // Wait briefly for async cache.put
    await new Promise((r) => setTimeout(r, 10));
    const d1Hit = await cache.fetchCachedJson(url1, { prunePrefix: 'showcase-catalog-index-' });
    assert.equal(d1Hit.url, url1);
    assert.equal(fetchCount, 1, 'Repeat fetch of same hashed index must hit CacheStorage');

    const d2 = await cache.fetchCachedJson(url2, { prunePrefix: 'showcase-catalog-index-' });
    assert.equal(d2.url, url2);
    assert.equal(fetchCount, 2);
    await new Promise((r) => setTimeout(r, 10));

    const bucket = buckets.get('cc-showcase-v2');
    const remaining = (await bucket.keys()).map((k) => k.url);
    assert.deepEqual(remaining, [url2], 'Older hashed catalog index must be pruned automatically');

    // 2. InstancedMesh + texture byte estimation & deep disposal
    const group = new THREE.Group();
    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    let texDisposed = 0;
    const fakeTex = { image: { width: 64, height: 64 }, dispose: () => { texDisposed += 1; } };
    const mat = new THREE.MeshStandardMaterial({ map: fakeTex });
    let matDisposed = 0;
    mat.addEventListener('dispose', () => { matDisposed += 1; });
    const inst = new THREE.InstancedMesh(boxGeo, mat, 10);
    let instDisposed = 0;
    const origInstDispose = inst.dispose.bind(inst);
    inst.dispose = () => { instDisposed += 1; origInstDispose(); };
    group.add(inst);
    const bytes = estimateConvertedBytes({ group, geometries: [] });
    assert.ok(bytes >= 64 * 64 * 4 + 10 * 16 * 4, `Expected >= texture + instanceMatrix bytes, got ${bytes}`);

    deepDisposeGpuEntry({ converted: { group, geometries: [] }, builtHandle: null, _disposed: false });
    assert.equal(instDisposed, 1);
    assert.equal(texDisposed, 1);
    assert.equal(matDisposed, 1);

    // 3. convertHandleToThreeGroup deduplicates identical non-channel materials
    const mkRaw = () => ({
      positions: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]),
      materialKey: 'wood_oak',
    });
    const converted = convertHandleToThreeGroup({
      object3D: { buffers: [mkRaw(), mkRaw()] },
    });
    assert.equal(converted.group.children.length, 2);
    assert.equal(
      converted.group.children[0].material,
      converted.group.children[1].material,
      'Identical materialKey buffers should share one MeshStandardMaterial instance'
    );
    converted.dispose();
  } finally {
    if (origCaches === undefined) delete globalThis.caches;
    else globalThis.caches = origCaches;
    if (origFetch === undefined) delete globalThis.fetch;
    else globalThis.fetch = origFetch;
  }
});

test('AnnotationStore O(1) summary cache invalidates cleanly across mutations', () => {
  const store = new AnnotationStore({ storage: makeMemoryStorage(), dispatchedRegistry: { batches: [] } });
  assert.deepEqual(store.countByStatus(), { total: 0, open: 0, dispatched: 0 });
  assert.deepEqual(store.getTargetStatusSummary('asset', 'foo'), { total: 0, open: 0, dispatched: 0 });

  const rec = store.add({
    targetType: 'asset',
    targetId: 'foo',
    targetName: 'Foo',
    severity: 'P1',
    note: 'check seam',
  });
  assert.deepEqual(store.countByStatus(), { total: 1, open: 1, dispatched: 0 });
  assert.deepEqual(store.getTargetStatusSummary('asset', 'foo'), { total: 1, open: 1, dispatched: 0 });

  store.markDispatched([rec.id], 'batch_x');
  assert.deepEqual(store.countByStatus(), { total: 1, open: 0, dispatched: 1 });
  assert.deepEqual(store.getTargetStatusSummary('asset', 'foo'), { total: 1, open: 0, dispatched: 1 });

  store.remove(rec.id);
  assert.deepEqual(store.countByStatus(), { total: 0, open: 0, dispatched: 0 });
  assert.deepEqual(store.getTargetStatusSummary('asset', 'foo'), { total: 0, open: 0, dispatched: 0 });
});

test('Strict hygiene across all new and modified showcase performance files', () => {
  const files = [
    'scripts/build/showcase-index.mjs',
    'scripts/build/showcase-index-worker.mjs',
    'src/dev/showcase/CatalogIndexClient.js',
    'src/dev/showcase/VirtualAssetList.js',
    'src/dev/showcase/showcasePortalApp.js',
    'src/dev/showcase/showcasePortalDevFallback.js',
    'src/dev/showcase/ShowcaseCacheManager.js',
    'src/dev/showcase/GalleryExperienceController.js',
    'src/dev/showcase/GalleryBackdropDiorama.js',
    'src/dev/worldChronicleApp.js',
    'src/dev/assetViewerApp.js',
  ];
  for (const rel of files) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(content.includes(' \u00b7 '), false, `Spaced middle-dot found in ${rel}`);
    const hygiene = validateTextHygiene(content, rel);
    assert.equal(hygiene.ok, true, `Text hygiene failed in ${rel}: ${JSON.stringify(hygiene.errors)}`);
    const ipIssues = scanSourceForCopyAndIp(content, rel).filter((x) => x.severity === 'error');
    assert.equal(ipIssues.length, 0, `Copy/IP errors in ${rel}: ${JSON.stringify(ipIssues)}`);
  }
});
