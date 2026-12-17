/**
 * @file tests/turn22-worker-entry.test.js
 * WP-22G verification for A15 browser Worker entry bundling boundary:
 * - Vite-recognized `new Worker(new URL(..., import.meta.url), { type: 'module' })`
 *   in `src/app/WebChunkWorker.js` outside the `VoxelChunkWorker` dependency graph.
 * - Zero standalone `new URL(..., import.meta.url)` asset emission or recursive
 *   worker bundling inside `src/workers/VoxelChunkWorker.js`'s transitive graph.
 * - `vite.config.js` `worker.format === 'es'` without triggering a build.
 * - `createWebChunkWorker` on-demand construction, explicit URL, and rejections.
 * - `ChunkWorkerPool` browser/factory/web_worker/node_threads/custom/microtask
 *   paths, partial-failure cleanup, cancellation, and concurrent disposal.
 * - `VoxelChunkWorker` direct execution, transferables, cancellation, and detach.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  CHUNK_BASE_VOXEL_SIZE_M,
  CHUNK_COLUMN_COUNT,
  CHUNK_MSG,
  computeChunkResultChecksum,
  formatChunkKey,
  getDefaultFallbackChunkBuilder,
  validateChunkResult,
} from '../src/workers/ChunkBuildProtocol.js';
import { ChunkWorkerPool } from '../src/workers/ChunkWorkerPool.js';
import { stripJsComments } from '../scripts/engineering/check-astra-standards.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const WORKER_ENTRY_ABS = path.join(REPO_ROOT, 'src/workers/VoxelChunkWorker.js');
const WEB_FACTORY_ABS = path.join(REPO_ROOT, 'src/app/WebChunkWorker.js');
const POOL_ABS = path.join(REPO_ROOT, 'src/workers/ChunkWorkerPool.js');
const TEST_SEED = 'CINDER-7042-GORGE';

// Exact patterns used by Vite 5.4 workerImportMetaUrlPlugin and assetImportMetaUrlPlugin.
const VITE_WORKER_IMPORT_META_URL_RE =
  /\bnew\s+(?:Worker|SharedWorker)\s*\(\s*(new\s+URL\s*\(\s*('[^']+'|"[^"]+"|`[^`]+`)\s*,\s*import\.meta\.url\s*\))/g;
const VITE_ASSET_IMPORT_META_URL_RE =
  /\bnew\s+URL\s*\(\s*('[^']+'|"[^"]+"|`[^`]+`)\s*,\s*import\.meta\.url\s*(?:,\s*)?\)/g;

function makeTinyChunkResult({ epoch = 0, seed = TEST_SEED, cx = 0, cz = 0, lod = 0, topVy = 3 } = {}) {
  const key = formatChunkKey(cx, cz);
  const topVyGrid = new Int16Array(CHUNK_COLUMN_COUNT);
  const surfaceHeight = new Int16Array(CHUNK_COLUMN_COUNT);
  const renderedSurfaceY = new Float32Array(CHUNK_COLUMN_COUNT);
  const surfY = (topVy + 1) * CHUNK_BASE_VOXEL_SIZE_M;
  topVyGrid.fill(topVy);
  surfaceHeight.fill(Math.round(surfY * 100));
  renderedSurfaceY.fill(surfY);

  const payload = {
    epoch,
    key,
    cx,
    cz,
    lod,
    seed,
    priority: 100,
    generatorVersion: 1,
    voxelSize: CHUNK_BASE_VOXEL_SIZE_M,
    supportVoxelSize: CHUNK_BASE_VOXEL_SIZE_M,
    occupancySy: 1,
    positions: new Float32Array([0, 1, 0, 1, 1, 0, 1, 1, 1]),
    normals: new Int8Array([0, 127, 0, 0, 127, 0, 0, 127, 0]),
    colors: new Uint8Array([120, 140, 110, 120, 140, 110, 120, 140, 110]),
    indices: new Uint32Array([0, 1, 2]),
    surfaceHeight,
    topVyGrid,
    renderedSurfaceY,
    occupancy: new Uint8Array(CHUNK_COLUMN_COUNT >>> 3),
    instanceTransforms: new Float32Array(0),
    checksum: '',
  };
  payload.checksum = computeChunkResultChecksum(payload);
  assert.equal(validateChunkResult(payload).ok, true);
  return payload;
}

function collectStaticRelativeClosure(entryAbs) {
  const visited = new Set();
  const stack = [path.resolve(entryAbs)];
  const edgeRe = /(?:import|export)\s+(?:[\s\S]*?\s+from\s+)?['"](\.[^'"]+)['"]/g;
  while (stack.length > 0) {
    const cur = stack.pop();
    if (visited.has(cur) || !fs.existsSync(cur)) continue;
    visited.add(cur);
    const code = stripJsComments(fs.readFileSync(cur, 'utf8'));
    edgeRe.lastIndex = 0;
    let m;
    while ((m = edgeRe.exec(code)) !== null) {
      stack.push(path.resolve(path.dirname(cur), m[1]));
    }
  }
  return visited;
}

async function withGlobals(overrides, fn) {
  const saved = new Map();
  for (const [key, value] of Object.entries(overrides)) {
    saved.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    if (value === undefined) {
      delete globalThis[key];
    } else {
      Object.defineProperty(globalThis, key, {
        value,
        configurable: true,
        writable: true,
        enumerable: true,
      });
    }
  }
  try {
    return await fn();
  } finally {
    for (const [key, desc] of saved.entries()) {
      if (desc) {
        Object.defineProperty(globalThis, key, desc);
      } else {
        delete globalThis[key];
      }
    }
  }
}

function makeFakeWebWorkerClass({ useEventTarget = true, failOnCall = -1, returnInvalid = false } = {}) {
  const calls = [];
  const instances = [];
  class FakeWebWorker {
    constructor(url, options) {
      const idx = calls.length;
      calls.push({ url, options });
      if (idx === failOnCall) {
        throw new Error(`Injected Worker constructor failure #${idx}`);
      }
      if (returnInvalid) {
        return { notAWorker: true };
      }
      this.index = idx;
      this.url = url;
      this.options = options;
      this.sent = [];
      this.terminated = false;
      this.onmessage = null;
      this.onerror = null;
      this.listeners = { message: new Set(), error: new Set() };
      if (useEventTarget) {
        this.addEventListener = (type, fn) => {
          if (this.listeners[type]) this.listeners[type].add(fn);
        };
        this.removeEventListener = (type, fn) => {
          if (this.listeners[type]) this.listeners[type].delete(fn);
        };
      }
      instances.push(this);
    }

    postMessage(msg, transfer) {
      this.sent.push({ msg, transfer });
    }

    terminate() {
      this.terminated = true;
    }

    emitMessage(data) {
      const ev = { data };
      for (const fn of this.listeners.message) fn(ev);
      if (typeof this.onmessage === 'function') this.onmessage(ev);
    }

    emitError(error) {
      const ev = { error, message: error?.message || String(error) };
      for (const fn of this.listeners.error) fn(ev);
      if (typeof this.onerror === 'function') this.onerror(ev);
    }
  }
  return { FakeWebWorker, calls, instances };
}

test('Turn 22G.1: WebChunkWorker lives outside worker graph with Vite literal, zero orphan URL, and ES worker config', async () => {
  const { FakeWebWorker, calls } = makeFakeWebWorkerClass();
  let webFactoryMod;
  await withGlobals({ Worker: FakeWebWorker }, async () => {
    webFactoryMod = await import('../src/app/WebChunkWorker.js');
  });

  // Lazy import: no Worker instantiated, no fallback builder registered, single named export.
  assert.deepEqual(Object.keys(webFactoryMod), ['createWebChunkWorker']);
  assert.equal(calls.length, 0, 'Importing WebChunkWorker.js must not instantiate a Worker');
  assert.equal(
    getDefaultFallbackChunkBuilder(),
    null,
    'Importing WebChunkWorker.js must not eagerly import MicroVoxelDioramaBuilder or VoxelChunkWorker'
  );

  // WebChunkWorker.js contains the exact Vite-recognized module worker literal and no imports.
  const factoryCode = stripJsComments(fs.readFileSync(WEB_FACTORY_ABS, 'utf8'));
  assert.equal(/\bimport\s+/.test(factoryCode), false, 'WebChunkWorker.js must have zero static imports');
  assert.equal(/\bimport\s*\(/.test(factoryCode), false, 'WebChunkWorker.js must have zero dynamic imports');

  VITE_WORKER_IMPORT_META_URL_RE.lastIndex = 0;
  const workerMatches = [...factoryCode.matchAll(VITE_WORKER_IMPORT_META_URL_RE)];
  assert.equal(workerMatches.length, 1, 'Expected exactly one Vite-recognized new Worker(new URL(..., import.meta.url))');
  const rawSpec = workerMatches[0][2].slice(1, -1);
  assert.equal(rawSpec, '../workers/VoxelChunkWorker.js');
  assert.equal(path.resolve(path.dirname(WEB_FACTORY_ABS), rawSpec), WORKER_ENTRY_ABS);
  assert.equal(fs.existsSync(WORKER_ENTRY_ABS), true);
  assert.match(
    factoryCode.slice(workerMatches[0].index),
    /\{\s*type\s*:\s*['"]module['"]\s*\}/,
    'Vite-recognized Worker literal must specify { type: "module" }'
  );

  // Transitive static closure of VoxelChunkWorker.js must never pull WebChunkWorker or emit orphan URLs.
  const closure = collectStaticRelativeClosure(WORKER_ENTRY_ABS);
  assert.equal(closure.has(POOL_ABS), true, 'Expected ChunkWorkerPool.js inside VoxelChunkWorker closure');
  assert.equal(closure.has(WEB_FACTORY_ABS), false, 'WebChunkWorker.js must stay strictly outside worker graph');

  for (const abs of closure) {
    const rel = path.relative(REPO_ROOT, abs);
    const code = stripJsComments(fs.readFileSync(abs, 'utf8'));
    assert.equal(code.includes('WebChunkWorker'), false, `${rel} must not reference WebChunkWorker`);
    VITE_ASSET_IMPORT_META_URL_RE.lastIndex = 0;
    assert.equal(
      VITE_ASSET_IMPORT_META_URL_RE.test(code),
      false,
      `${rel} must not contain standalone new URL(..., import.meta.url)`
    );
    assert.equal(/\bnew\s+(?:Worker|SharedWorker)\s*\(/.test(code), false, `${rel} must not call new Worker(...)`);
  }

  // ChunkWorkerPool.js itself must not reference VoxelChunkWorker via new URL or relative import().
  const poolCode = stripJsComments(fs.readFileSync(POOL_ABS, 'utf8'));
  assert.equal(/\bnew\s+URL\b/.test(poolCode), false, 'ChunkWorkerPool.js must not call new URL(...)');
  assert.equal(
    /\bimport\s*\(\s*['"][^'"]*VoxelChunkWorker[^'"]*['"]\s*\)/.test(poolCode),
    false,
    'ChunkWorkerPool.js must not statically/dynamically import VoxelChunkWorker by literal'
  );

  // vite.config.js must configure ES output format for module workers (no build invoked).
  const { default: viteConfig } = await import('../vite.config.js');
  assert.equal(viteConfig.worker?.format, 'es');
});

test('Turn 22G.2: createWebChunkWorker creates module Workers, honors explicit URLs, and rejects invalid inputs', async () => {
  const { createWebChunkWorker } = await import('../src/app/WebChunkWorker.js');

  await withGlobals({ Worker: undefined }, () => {
    assert.throws(() => createWebChunkWorker(), /unavailable/i);
  });

  const { FakeWebWorker, calls } = makeFakeWebWorkerClass();
  await withGlobals({ Worker: FakeWebWorker }, () => {
    const wDefault = createWebChunkWorker();
    const wIndexedNull = createWebChunkWorker(0, null);
    const wIndexedUndef = createWebChunkWorker(2, undefined);
    assert.ok(wDefault instanceof FakeWebWorker);
    assert.ok(wIndexedNull instanceof FakeWebWorker);
    assert.ok(wIndexedUndef instanceof FakeWebWorker);
    for (let i = 0; i < 3; i++) {
      assert.ok(calls[i].url instanceof URL);
      assert.equal(fileURLToPath(calls[i].url), WORKER_ENTRY_ABS);
      assert.deepEqual(calls[i].options, { type: 'module' });
    }

    const explicitStr = 'https://example.test/custom-worker.js';
    createWebChunkWorker(0, explicitStr);
    assert.equal(calls[3].url, explicitStr);
    assert.deepEqual(calls[3].options, { type: 'module' });

    const explicitUrl = new URL('https://example.test/custom-worker-url.js');
    createWebChunkWorker(1, explicitUrl);
    assert.equal(calls[4].url, explicitUrl);
    assert.deepEqual(calls[4].options, { type: 'module' });

    for (const badUrl of ['', '   ', 42, {}, []]) {
      assert.throws(() => createWebChunkWorker(0, badUrl), TypeError);
    }
    assert.equal(calls.length, 5, 'Invalid explicit URLs must reject before constructing Worker');
  });

  const { FakeWebWorker: FailingWorker } = makeFakeWebWorkerClass({ failOnCall: 0 });
  await withGlobals({ Worker: FailingWorker }, () => {
    assert.throws(() => createWebChunkWorker(0, null), /Injected Worker constructor failure #0/);
  });
});

test('Turn 22G.3: ChunkWorkerPool browser paths support factory, explicit URL, cancellation, cleanup, and fallback', async () => {
  const { createWebChunkWorker } = await import('../src/app/WebChunkWorker.js');

  // Invalid workerUrl rejects synchronously.
  for (const badUrl of ['', '   ', 123, {}]) {
    assert.throws(() => new ChunkWorkerPool({ workerUrl: badUrl }), TypeError);
  }

  // 3a: backend='web_worker' with createWebChunkWorker (both EventTarget and onmessage-only variants).
  for (const useEventTarget of [true, false]) {
    const { FakeWebWorker, instances } = makeFakeWebWorkerClass({ useEventTarget });
    await withGlobals({ window: {}, Worker: FakeWebWorker }, async () => {
      const pool = new ChunkWorkerPool({
        workerCount: 2,
        backend: 'web_worker',
        workerFactory: createWebChunkWorker,
      });
      await pool.init();
      assert.equal(pool.activeBackend, 'web_worker');
      assert.equal(instances.length, 2);
      assert.equal(fileURLToPath(instances[0].url), WORKER_ENTRY_ABS);

      const p0 = pool.submitChunk({ cx: 1, cz: 2 });
      const p1 = pool.submitChunk({ cx: 3, cz: 4 });
      const build0 = instances[0].sent[0].msg;
      assert.equal(build0.type, CHUNK_MSG.BUILD_CHUNK);
      instances[0].emitMessage({
        type: CHUNK_MSG.CHUNK_RESULT,
        taskId: build0.taskId,
        epoch: 0,
        key: '1,2',
        result: makeTinyChunkResult({ cx: 1, cz: 2 }),
      });
      assert.equal((await p0).status, 'completed');

      const build1 = instances[1].sent[0].msg;
      assert.equal(pool.cancelChunk('3,4'), true);
      assert.ok(instances[1].sent.some((s) => s.msg.type === CHUNK_MSG.CANCEL_CHUNK && s.msg.key === '3,4'));
      instances[1].emitMessage({
        type: CHUNK_MSG.CHUNK_RESULT,
        taskId: build1.taskId,
        cancelled: true,
        epoch: 0,
        key: '3,4',
        result: null,
      });
      assert.equal((await p1).reason, 'cancelled_chunk');

      pool.bumpEpoch();
      assert.ok(instances[0].sent.some((s) => s.msg.type === CHUNK_MSG.CANCEL_EPOCH && s.msg.epoch === 0));

      await pool.dispose();
      for (const inst of instances) {
        assert.equal(inst.terminated, true);
        assert.equal(inst.listeners.message.size, 0);
        assert.equal(inst.listeners.error.size, 0);
        assert.equal(inst.onmessage, null);
        assert.equal(inst.onerror, null);
      }
    });
  }

  // 3b: backend='web_worker' partial failure cleans up prior slot and rejects.
  {
    const { FakeWebWorker, instances } = makeFakeWebWorkerClass({ failOnCall: 1 });
    await withGlobals({ window: {}, Worker: FakeWebWorker }, async () => {
      const pool = new ChunkWorkerPool({
        workerCount: 2,
        backend: 'web_worker',
        workerFactory: createWebChunkWorker,
      });
      const pending = pool.submitChunk({ cx: 0, cz: 0 });
      await assert.rejects(pool.init(), /Failed to initialize requested Web Worker backend/);
      await assert.rejects(pending, /Failed to initialize requested Web Worker backend/);
      assert.equal(instances.length, 1);
      assert.equal(instances[0].terminated, true);
      assert.equal(instances[0].listeners.message.size, 0);
      assert.equal(pool.activeBackend, 'uninitialized');
      assert.equal(pool.getStats().spawnedWorkers, 0);
      await pool.dispose();
    });
  }

  // 3c: backend='auto' with createWebChunkWorker cleans up partial slot and falls back to microtask without retry.
  {
    const { FakeWebWorker, calls, instances } = makeFakeWebWorkerClass({ failOnCall: 1 });
    await withGlobals({ window: {}, Worker: FakeWebWorker }, async () => {
      const pool = new ChunkWorkerPool({
        workerCount: 2,
        backend: 'auto',
        workerFactory: createWebChunkWorker,
        fallbackBuildFn: (req) => makeTinyChunkResult(req),
      });
      await pool.init();
      assert.equal(pool.activeBackend, 'microtask');
      assert.equal(calls.length, 2, 'Auto fallback must not re-invoke failing Worker constructor');
      assert.equal(instances.length, 1);
      assert.equal(instances[0].terminated, true);
      const out = await pool.submitChunk({ cx: 2, cz: -1 });
      assert.equal(out.status, 'completed');
      await pool.dispose();
    });
  }

  // 3d: backend='auto' with no workerFactory and no workerUrl does not call new Worker(null); uses microtask.
  {
    const { FakeWebWorker, calls } = makeFakeWebWorkerClass();
    await withGlobals({ window: {}, Worker: FakeWebWorker }, async () => {
      const pool = new ChunkWorkerPool({
        workerCount: 1,
        backend: 'auto',
        fallbackBuildFn: (req) => makeTinyChunkResult(req),
      });
      await pool.init();
      assert.equal(calls.length, 0);
      assert.equal(pool.activeBackend, 'microtask');
      await pool.dispose();
    });
  }

  // 3e: backend='web_worker' without workerFactory or workerUrl rejects cleanly.
  {
    const { FakeWebWorker, calls } = makeFakeWebWorkerClass();
    await withGlobals({ window: {}, Worker: FakeWebWorker }, async () => {
      const pool = new ChunkWorkerPool({ workerCount: 1, backend: 'web_worker' });
      await assert.rejects(pool.init(), /Missing explicit workerUrl or workerFactory/);
      assert.equal(calls.length, 0);
      await pool.dispose();
    });
  }

  // 3f: explicit workerUrl without workerFactory uses Web Worker and cleans up on partial failure.
  {
    const { FakeWebWorker, calls, instances } = makeFakeWebWorkerClass({ useEventTarget: false });
    await withGlobals({ window: {}, Worker: FakeWebWorker }, async () => {
      const url = new URL('https://example.test/explicit.js');
      const pool = new ChunkWorkerPool({ workerCount: 1, backend: 'auto', workerUrl: url });
      await pool.init();
      assert.equal(pool.activeBackend, 'web_worker');
      assert.equal(calls[0].url, url);
      assert.deepEqual(calls[0].options, { type: 'module' });
      const p = pool.submitChunk({ cx: 0, cz: 1 });
      const sent = instances[0].sent[0].msg;
      instances[0].emitMessage({
        type: CHUNK_MSG.CHUNK_RESULT,
        taskId: sent.taskId,
        epoch: 0,
        key: '0,1',
        result: makeTinyChunkResult({ cx: 0, cz: 1 }),
      });
      assert.equal((await p).status, 'completed');
      await pool.dispose();
      assert.equal(instances[0].terminated, true);
    });

    const { FakeWebWorker: FailingExplicit, instances: partialInst } = makeFakeWebWorkerClass({ failOnCall: 1 });
    await withGlobals({ window: {}, Worker: FailingExplicit }, async () => {
      const pool = new ChunkWorkerPool({
        workerCount: 2,
        backend: 'auto',
        workerUrl: 'https://example.test/explicit.js',
        fallbackBuildFn: (req) => makeTinyChunkResult(req),
      });
      await pool.init();
      assert.equal(pool.activeBackend, 'microtask');
      assert.equal(partialInst.length, 1);
      assert.equal(partialInst[0].terminated, true);
      await pool.dispose();
    });
  }

  // 3g: createWebChunkWorker receives and forwards explicit workerUrl.
  {
    const { FakeWebWorker, calls } = makeFakeWebWorkerClass();
    await withGlobals({ window: {}, Worker: FakeWebWorker }, async () => {
      const pool = new ChunkWorkerPool({
        workerCount: 1,
        backend: 'auto',
        workerFactory: createWebChunkWorker,
        workerUrl: 'https://example.test/override.js',
      });
      await pool.init();
      assert.equal(pool.activeBackend, 'custom');
      assert.equal(calls[0].url, 'https://example.test/override.js');
      await pool.dispose();
    });
  }

  // 3h: invalid endpoint returned by Web Worker constructor rejects.
  {
    const { FakeWebWorker } = makeFakeWebWorkerClass({ returnInvalid: true });
    await withGlobals({ window: {}, Worker: FakeWebWorker }, async () => {
      const pool = new ChunkWorkerPool({
        workerCount: 1,
        backend: 'web_worker',
        workerUrl: 'https://example.test/bad-handle.js',
      });
      await assert.rejects(pool.init(), /must return an endpoint with postMessage/);
      await pool.dispose();
    });
  }

  // 3i: backend='web_worker' with Worker unavailable rejects.
  await withGlobals({ window: {}, Worker: undefined }, async () => {
    const pool = new ChunkWorkerPool({
      workerCount: 1,
      backend: 'web_worker',
      workerFactory: createWebChunkWorker,
    });
    await assert.rejects(pool.init(), /unavailable/i);
    await pool.dispose();
  });
});

test('Turn 22G.4: Microtask backend rejects missing builder in browser, supports explicit module URL, and handles concurrent dispose', async () => {
  assert.equal(getDefaultFallbackChunkBuilder(), null);

  // 4a: Missing builder/URL in simulated browser rejects.
  await withGlobals({ window: {}, Worker: undefined }, async () => {
    const pool = new ChunkWorkerPool({ workerCount: 1, backend: 'microtask' });
    await assert.rejects(pool.init(), /Microtask backend requires fallbackBuildFn/);
    await pool.dispose();
  });

  // 4b: Explicit workerUrl exporting executeChunkRequestDirect works in simulated browser.
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wp22g-micro-'));
  try {
    const protocolUrl = pathToFileURL(path.join(REPO_ROOT, 'src/workers/ChunkBuildProtocol.js')).href;
    const goodModPath = path.join(tmpDir, 'good-micro.mjs');
    fs.writeFileSync(
      goodModPath,
      [
        `import { CHUNK_BASE_VOXEL_SIZE_M, CHUNK_COLUMN_COUNT, computeChunkResultChecksum, formatChunkKey } from ${JSON.stringify(protocolUrl)};`,
        'export function executeChunkRequestDirect(req) {',
        '  const topVyGrid = new Int16Array(CHUNK_COLUMN_COUNT).fill(2);',
        '  const surfaceHeight = new Int16Array(CHUNK_COLUMN_COUNT).fill(75);',
        '  const renderedSurfaceY = new Float32Array(CHUNK_COLUMN_COUNT).fill(3 * CHUNK_BASE_VOXEL_SIZE_M);',
        '  const res = {',
        '    epoch: req.epoch, key: formatChunkKey(req.cx, req.cz), cx: req.cx, cz: req.cz, lod: req.lod,',
        '    seed: req.seed, priority: req.priority, generatorVersion: req.generatorVersion,',
        '    positions: new Float32Array([0, 0, 0, 1, 0, 0, 0, 0, 1]),',
        '    normals: new Int8Array([0, 127, 0, 0, 127, 0, 0, 127, 0]),',
        '    colors: new Uint8Array([10, 20, 30, 10, 20, 30, 10, 20, 30]),',
        '    indices: new Uint32Array([0, 1, 2]),',
        '    surfaceHeight, topVyGrid, renderedSurfaceY,',
        '    occupancy: new Uint8Array(CHUNK_COLUMN_COUNT >>> 3),',
        '    instanceTransforms: new Float32Array(0), checksum: ""',
        '  };',
        '  res.checksum = computeChunkResultChecksum(res);',
        '  return res;',
        '}',
      ].join('\n'),
      'utf8'
    );
    const badModPath = path.join(tmpDir, 'bad-micro.mjs');
    fs.writeFileSync(badModPath, 'export const missing = true;\n', 'utf8');

    await withGlobals({ window: {}, Worker: undefined }, async () => {
      const pool = new ChunkWorkerPool({
        workerCount: 1,
        backend: 'microtask',
        workerUrl: pathToFileURL(goodModPath),
      });
      await pool.init();
      assert.equal(pool.activeBackend, 'microtask');
      const out = await pool.submitChunk({ cx: 4, cz: -2 });
      assert.equal(out.status, 'completed');
      assert.equal(out.result.key, '4,-2');
      await pool.dispose();

      // 4c: Module missing executeChunkRequestDirect rejects.
      const badPool = new ChunkWorkerPool({
        workerCount: 1,
        backend: 'microtask',
        workerUrl: pathToFileURL(badModPath),
      });
      await assert.rejects(badPool.init(), /must export executeChunkRequestDirect/);
      await badPool.dispose();

      // 4d: Concurrent dispose during async init leaves zero spawned workers.
      const racingPool = new ChunkWorkerPool({
        workerCount: 2,
        backend: 'microtask',
        workerUrl: pathToFileURL(goodModPath),
      });
      const initP = racingPool.init();
      await racingPool.dispose();
      await initP;
      assert.equal(racingPool.disposed, true);
      assert.equal(racingPool.getStats().spawnedWorkers, 0);
      assert.equal((await racingPool.submitChunk({ cx: 0, cz: 0 })).reason, 'pool_disposed');
    });
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Turn 22G.5: Custom endpoint and Node worker_threads preserve explicit URL, default URL, and fallback', async () => {
  const { createWebChunkWorker } = await import('../src/app/WebChunkWorker.js');

  // 5a: backend='custom' without workerFactory rejects.
  const noFactoryPool = new ChunkWorkerPool({ backend: 'custom' });
  await assert.rejects(noFactoryPool.init(), /Missing workerFactory/);
  await noFactoryPool.dispose();

  // 5b: Custom factory receives (index, null) when workerUrl omitted, preserves custom backend.
  const seenArgs = [];
  const customPool = new ChunkWorkerPool({
    workerCount: 1,
    workerFactory: (index, url) => {
      seenArgs.push([index, url]);
      return {
        listeners: new Map(),
        terminated: false,
        on(ev, fn) { this.listeners.set(ev, fn); },
        removeAllListeners() { this.listeners.clear(); },
        postMessage(msg) {
          if (msg.type === CHUNK_MSG.BUILD_CHUNK) {
            this.listeners.get('message')?.({
              type: CHUNK_MSG.CHUNK_RESULT,
              taskId: msg.taskId,
              epoch: msg.request.epoch,
              key: formatChunkKey(msg.request.cx, msg.request.cz),
              result: makeTinyChunkResult(msg.request),
            });
          }
        },
        terminate() { this.terminated = true; },
      };
    },
  });
  await customPool.init();
  assert.equal(customPool.activeBackend, 'custom');
  assert.deepEqual(seenArgs, [[0, null]]);
  assert.equal((await customPool.submitChunk({ cx: 0, cz: 0 })).status, 'completed');
  await customPool.dispose();

  // 5c: Real node:worker_threads with explicit tiny workerUrl + Transferables.
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wp22g-node-'));
  try {
    const protocolUrl = pathToFileURL(path.join(REPO_ROOT, 'src/workers/ChunkBuildProtocol.js')).href;
    const tinyWorkerPath = path.join(tmpDir, 'tiny-node-worker.mjs');
    fs.writeFileSync(
      tinyWorkerPath,
      [
        "import { parentPort } from 'node:worker_threads';",
        `import { CHUNK_BASE_VOXEL_SIZE_M, CHUNK_COLUMN_COUNT, CHUNK_MSG, collectChunkTransferables, computeChunkResultChecksum, formatChunkKey } from ${JSON.stringify(protocolUrl)};`,
        "parentPort.on('message', (msg) => {",
        '  if (msg.type !== CHUNK_MSG.BUILD_CHUNK) return;',
        '  const req = msg.request;',
        '  const topVyGrid = new Int16Array(CHUNK_COLUMN_COUNT).fill(1);',
        '  const surfaceHeight = new Int16Array(CHUNK_COLUMN_COUNT).fill(50);',
        '  const renderedSurfaceY = new Float32Array(CHUNK_COLUMN_COUNT).fill(2 * CHUNK_BASE_VOXEL_SIZE_M);',
        '  const res = {',
        '    epoch: req.epoch, key: formatChunkKey(req.cx, req.cz), cx: req.cx, cz: req.cz, lod: req.lod,',
        '    seed: req.seed, priority: req.priority, generatorVersion: req.generatorVersion,',
        '    positions: new Float32Array([0, 0, 0, 1, 0, 0, 0, 0, 1]),',
        '    normals: new Int8Array([0, 127, 0, 0, 127, 0, 0, 127, 0]),',
        '    colors: new Uint8Array([90, 90, 90, 90, 90, 90, 90, 90, 90]),',
        '    indices: new Uint32Array([0, 1, 2]),',
        '    surfaceHeight, topVyGrid, renderedSurfaceY,',
        '    occupancy: new Uint8Array(CHUNK_COLUMN_COUNT >>> 3),',
        '    instanceTransforms: new Float32Array(0), checksum: ""',
        '  };',
        '  res.checksum = computeChunkResultChecksum(res);',
        '  const transfers = collectChunkTransferables(res);',
        '  parentPort.postMessage({ type: CHUNK_MSG.CHUNK_RESULT, taskId: msg.taskId, epoch: res.epoch, key: res.key, result: res }, transfers);',
        '});',
      ].join('\n'),
      'utf8'
    );

    const nodePool = new ChunkWorkerPool({
      workerCount: 1,
      backend: 'node_threads',
      workerUrl: pathToFileURL(tinyWorkerPath),
    });
    await nodePool.init();
    assert.equal(nodePool.activeBackend, 'node_threads');
    const out = await nodePool.submitChunk({ cx: 2, cz: 3 });
    assert.equal(out.status, 'completed');
    assert.equal(out.result.key, '2,3');
    await nodePool.dispose();

    // 5d: backend='node_threads' rejects unsupported URL scheme.
    const badNodePool = new ChunkWorkerPool({
      workerCount: 1,
      backend: 'node_threads',
      workerUrl: new URL('https://example.test/not-a-file.js'),
    });
    await assert.rejects(badNodePool.init(), /Failed to initialize requested node:worker_threads backend/);
    await badNodePool.dispose();

    // 5e: In Node (no globalThis.Worker), backend='auto' with createWebChunkWorker falls back to node_threads.
    await withGlobals({ window: undefined, Worker: undefined }, async () => {
      const autoNodePool = new ChunkWorkerPool({
        workerCount: 1,
        backend: 'auto',
        workerFactory: createWebChunkWorker,
        workerUrl: pathToFileURL(tinyWorkerPath),
      });
      await autoNodePool.init();
      assert.equal(autoNodePool.activeBackend, 'node_threads');
      const autoOut = await autoNodePool.submitChunk({ cx: -1, cz: 5 });
      assert.equal(autoOut.status, 'completed');
      assert.equal(autoOut.result.key, '-1,5');
      await autoNodePool.dispose();
    });
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Turn 22G.6: Node default worker URL, direct call, transferables, cancellation, and endpoint detach', async () => {
  // Verify Node microtask default URL resolution works even before importing VoxelChunkWorker.js directly.
  assert.equal(getDefaultFallbackChunkBuilder(), null);
  const microPool = new ChunkWorkerPool({ workerCount: 1, backend: 'microtask', seed: TEST_SEED });
  await microPool.init();
  assert.equal(microPool.activeBackend, 'microtask');
  const microOut = await microPool.submitChunk({ cx: 0, cz: 0, lod: 2 });
  assert.equal(microOut.status, 'completed');
  assert.equal(validateChunkResult(microOut.result).ok, true);
  await microPool.dispose();

  const { attachChunkWorkerEndpoint, executeChunkRequestDirect } = await import('../src/workers/VoxelChunkWorker.js');

  // Direct call matches microtask checksum.
  const direct = executeChunkRequestDirect({ epoch: 0, seed: TEST_SEED, cx: 0, cz: 0, lod: 2 });
  assert.equal(direct.checksum, microOut.result.checksum);

  // Real node:worker_threads default URL resolution (no explicit workerUrl, no workerFactory).
  const defaultNodePool = new ChunkWorkerPool({ workerCount: 1, backend: 'node_threads', seed: TEST_SEED });
  try {
    await defaultNodePool.init();
    assert.equal(defaultNodePool.activeBackend, 'node_threads');
    const nodeOut = await defaultNodePool.submitChunk({ cx: 0, cz: 0, lod: 2 });
    assert.equal(nodeOut.status, 'completed');
    assert.equal(nodeOut.result.checksum, direct.checksum);
  } finally {
    await defaultNodePool.dispose();
  }

  // Reject invalid endpoints.
  assert.throws(() => attachChunkWorkerEndpoint(null), TypeError);
  assert.throws(() => attachChunkWorkerEndpoint({}), TypeError);

  // Verify PING, CANCEL_CHUNK, CANCEL_EPOCH, BUILD_CHUNK transferables, and SHUTDOWN detach/close on onmessage endpoint.
  const sent = [];
  let closed = false;
  const domEp = {
    onmessage: null,
    postMessage(payload, transfer) {
      sent.push({ payload, transfer });
    },
    close() {
      closed = true;
    },
  };
  attachChunkWorkerEndpoint(domEp);
  assert.equal(typeof domEp.onmessage, 'function');

  domEp.onmessage({ data: { type: CHUNK_MSG.PING } });
  assert.equal(sent.at(-1).payload.type, CHUNK_MSG.PONG);

  domEp.onmessage({ data: { type: CHUNK_MSG.CANCEL_CHUNK, epoch: 1, key: '9,9' } });
  domEp.onmessage({
    data: { type: CHUNK_MSG.BUILD_CHUNK, taskId: 11, request: { epoch: 1, seed: TEST_SEED, cx: 9, cz: 9, lod: 2 } },
  });
  assert.equal(sent.at(-1).payload.cancelled, true);

  domEp.onmessage({ data: { type: CHUNK_MSG.CANCEL_EPOCH, epoch: 1 } });
  domEp.onmessage({
    data: { type: CHUNK_MSG.BUILD_CHUNK, taskId: 12, request: { epoch: 1, seed: TEST_SEED, cx: 0, cz: 0, lod: 2 } },
  });
  assert.equal(sent.at(-1).payload.cancelled, true);

  domEp.onmessage({
    type: CHUNK_MSG.BUILD_CHUNK,
    taskId: 13,
    request: { epoch: 2, seed: TEST_SEED, cx: 0, cz: 0, lod: 2 },
  });
  const built = sent.at(-1);
  assert.equal(built.payload.type, CHUNK_MSG.CHUNK_RESULT);
  assert.equal(built.payload.cancelled, false);
  assert.equal(built.payload.result.checksum, direct.checksum);
  assert.ok(Array.isArray(built.transfer) && built.transfer.length >= 9);
  assert.equal(new Set(built.transfer).size, built.transfer.length, 'Transferables must be deduplicated');
  for (const buf of built.transfer) {
    assert.ok(buf instanceof ArrayBuffer && buf.byteLength > 0);
  }

  domEp.onmessage({ data: { type: CHUNK_MSG.SHUTDOWN } });
  assert.equal(closed, true);
  assert.equal(domEp.onmessage, null);

  // Verify explicit detach on addEventListener and EventEmitter-style endpoints (idempotent).
  const etListeners = new Set();
  const etEp = {
    postMessage() {},
    addEventListener(ev, fn) { if (ev === 'message') etListeners.add(fn); },
    removeEventListener(ev, fn) { if (ev === 'message') etListeners.delete(fn); },
  };
  const etHandle = attachChunkWorkerEndpoint(etEp);
  assert.equal(etListeners.size, 1);
  etHandle.detach();
  etHandle.detach();
  assert.equal(etListeners.size, 0);

  const eeListeners = new Set();
  const eeEp = {
    postMessage() {},
    on(ev, fn) { if (ev === 'message') eeListeners.add(fn); },
    off(ev, fn) { if (ev === 'message') eeListeners.delete(fn); },
  };
  const eeHandle = attachChunkWorkerEndpoint(eeEp);
  assert.equal(eeListeners.size, 1);
  eeHandle.detach();
  eeHandle.detach();
  assert.equal(eeListeners.size, 0);
});
