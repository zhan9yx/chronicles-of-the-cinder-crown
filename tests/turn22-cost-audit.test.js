/**
 * @file tests/turn22-cost-audit.test.js
 * WP-22AJ verification for A15 cost tool decomposition, explicit Worker/artifact
 * dependency auditing (`--check-worker-imports DIR`), three meshing-path separation,
 * and four budget-system attribution (all using synthetic fixtures; no full builds).
 */

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import * as worldCost from '../scripts/engineering/lib/world-cost.mjs';
import {
  WORLD_COST_SCHEMA_VERSION,
  collectGpuBudgetSnapshot,
  describeMeshingPaths,
  findStaticCycles,
  formatWorldCostText,
  inspectDist,
  probePackDescriptor,
  scanModuleImports,
  summarizeTelemetryAvailability,
} from '../scripts/engineering/lib/world-cost.mjs';
import * as worldCostImports from '../scripts/engineering/lib/world-cost-imports.mjs';
import { checkWorkerImports } from '../scripts/engineering/lib/world-cost-imports.mjs';
import * as worldCostMeshing from '../scripts/engineering/lib/world-cost-meshing.mjs';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const CLI_PATH = path.join(REPO_ROOT, 'scripts/engineering/inspect-world-cost.mjs');
const LIB_DIR = path.join(REPO_ROOT, 'scripts/engineering/lib');

function withTempDir(prefix, fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  let done;
  try {
    done = fn(dir);
  } catch (err) {
    fs.rmSync(dir, { recursive: true, force: true });
    throw err;
  }
  if (done && typeof done.then === 'function') {
    return done.finally(() => {
      fs.rmSync(dir, { recursive: true, force: true });
    });
  }
  fs.rmSync(dir, { recursive: true, force: true });
  return done;
}

function writeFiles(rootDir, files) {
  for (const [rel, content] of Object.entries(files)) {
    const abs = path.join(rootDir, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, 'utf8');
  }
}

function snapshotTree(rootDir) {
  const out = [];
  const stack = [rootDir];
  while (stack.length > 0) {
    const cur = stack.pop();
    for (const entry of fs.readdirSync(cur, { withFileTypes: true })) {
      const abs = path.join(cur, entry.name);
      const rel = path.relative(rootDir, abs).split(path.sep).join('/');
      if (entry.isDirectory()) {
        stack.push(abs);
      } else {
        const st = fs.lstatSync(abs);
        out.push(`${rel}:${st.size}:${st.isSymbolicLink() ? 'L' : 'F'}`);
      }
    }
  }
  return out.sort();
}

function runCli(args) {
  return spawnSync(process.execPath, [CLI_PATH, ...args], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
}

test('Turn 22AJ.1: Reference exemplar catches 3 broken imports inside an orphan worker when main HTML is clean', () => {
  withTempDir('cinder-t22aj-exemplar-', (tmp) => {
    const dist = path.join(tmp, 'dist');
    writeFiles(dist, {
      'index.html': '<!doctype html><script type="module" src="./assets/index-AAA111.js"></script>',
      'assets/index-AAA111.js': 'import { boot } from "./shared-BBB222.js"; boot();\n',
      'assets/shared-BBB222.js': 'export function boot() { return true; }\n',
      'assets/VoxelChunkWorker-BvsZGwu8.js': [
        '// Raw unbundled orphan worker emitted into assets/',
        'import { CHUNK_MSG } from "./ChunkBuildProtocol.js";',
        'import { buildPureChunkPayload } from "../world/MicroVoxelDioramaBuilder.js";',
        'import { MacroWorldGraph } from "../world/MacroWorldGraph.js";',
        'export const info = { CHUNK_MSG, buildPureChunkPayload, MacroWorldGraph };',
      ].join('\n'),
    });

    const before = snapshotTree(dist);
    const distReport = inspectDist(dist, { includeGzip: false });
    assert.equal(distReport.ok, true);
    assert.equal(distReport.entries[0].unresolved.missing.length, 0);
    assert.deepEqual(distReport.diskSummary.unreferencedJsFiles, ['assets/VoxelChunkWorker-BvsZGwu8.js']);

    const audit = checkWorkerImports(dist);
    assert.equal(audit.ok, false);
    assert.equal(audit.readOnly, true);
    assert.ok(audit.failureReasons.includes('missing_imports'));
    assert.ok(audit.failureReasons.includes('orphan_worker_files'));
    assert.equal(audit.summary.totalMissing, 3);
    assert.equal(audit.summary.htmlMissing, 0);
    assert.equal(audit.summary.workerMissing, 3);
    assert.equal(audit.summary.orphanMissing, 3);
    assert.deepEqual(audit.orphans.workerFiles, ['assets/VoxelChunkWorker-BvsZGwu8.js']);
    assert.deepEqual(
      audit.issues.missing.map((m) => m.specifier),
      ['../world/MacroWorldGraph.js', '../world/MicroVoxelDioramaBuilder.js', './ChunkBuildProtocol.js']
    );
    for (const m of audit.issues.missing) {
      assert.equal(m.from, 'assets/VoxelChunkWorker-BvsZGwu8.js');
      assert.equal(m.fromRole, 'orphan_worker');
      assert.equal(m.edgeKind, 'static_import');
      assert.ok(m.line >= 2 && m.line <= 4);
    }

    // CLI standalone JSON & text output exit non-zero and never write to dist.
    const cliJson = runCli(['--check-worker-imports', dist, '--json']);
    assert.equal(cliJson.status, 1, cliJson.stderr || cliJson.stdout);
    const payload = JSON.parse(cliJson.stdout);
    assert.equal(payload.ok, false);
    assert.equal(payload.schemaVersion, WORLD_COST_SCHEMA_VERSION);
    assert.equal(payload.workerImports.summary.totalMissing, 3);

    const cliText = runCli(['--check-worker-imports', dist]);
    assert.equal(cliText.status, 1);
    assert.match(cliText.stdout, /ChunkBuildProtocol\.js/);
    assert.match(cliText.stdout, /MicroVoxelDioramaBuilder\.js/);
    assert.match(cliText.stdout, /MacroWorldGraph\.js/);
    assert.match(cliText.stdout, /orphanWorker: assets\/VoxelChunkWorker-BvsZGwu8\.js/);

    assert.deepEqual(snapshotTree(dist), before, 'check-worker-imports must be strictly read-only');
  });
});

test('Turn 22AJ.2: Valid Vite 5.4 bundled workers with relative base, nested URL wrappers, and comments/strings pass', () => {
  withTempDir('cinder-t22aj-valid-', (tmp) => {
    const dist = path.join(tmp, 'dist');
    writeFiles(dist, {
      'index.html': '<!doctype html><link rel="stylesheet" href="./assets/app.css"><script type="module" src="./assets/index-111.js"></script>',
      'assets/app.css': 'body{margin:0}',
      'assets/index-111.js': [
        '// Fake imports in comments: import "./nope.js"; new Worker("./nope-w.js");',
        'const s = "new Worker(new URL(\'./nope2.js\', import.meta.url))";',
        'const r = /import "\\.\\/nope3\\.js"/g;',
        'export const w1 = () => new Worker(new URL(""+new URL("VoxelChunkWorker-ABC.js",import.meta.url).href,import.meta.url),{type:"module"});',
        'export const w2 = () => new Worker(new URL(/* @vite-ignore */ "./worker-b.js?v=1#frag", import.meta.url,), { type: "module" });',
        'const w3Url = new URL("worker-c.js", import.meta.url);',
        'export const w3 = () => new SharedWorker(w3Url, { type: "module" });',
        'export const used = [s, r];',
      ].join('\n'),
      'assets/VoxelChunkWorker-ABC.js': [
        'import { helper } from "./shared-w.js";',
        'export { helper as reHelper } from "./shared-w.js";',
        'export const lazy = () => import("./lazy-w.js");',
        'export const tpl = () => import(`./no-sub-w.js`);',
        'export const dataUrl = new URL("./data.json", import.meta.url);',
        'self.onmessage = () => helper();',
      ].join('\n'),
      'assets/shared-w.js': 'export const helper = () => 42;\n',
      'assets/lazy-w.js': 'export const z = 1;\n',
      'assets/no-sub-w.js': 'export const n = 2;\n',
      'assets/data.json': '{"ok":true}\n',
      'assets/worker-b.js': 'export const b = 1;\n',
      'assets/worker-c.js': 'export const c = 1;\n',
    });

    const audit = checkWorkerImports(dist);
    assert.equal(audit.ok, true, JSON.stringify(audit.issues, null, 2));
    assert.equal(audit.hasWorkerEntry, true);
    assert.equal(audit.zeroWorkerReferences, false);
    assert.equal(audit.summary.workerEntryCount, 3);
    assert.deepEqual(
      audit.workerEntries.map((w) => w.file),
      ['assets/VoxelChunkWorker-ABC.js', 'assets/worker-b.js', 'assets/worker-c.js']
    );
    assert.deepEqual(audit.orphans.allJsFiles, []);
    assert.deepEqual(audit.issues.standaloneWorkerUrlRefs, []);
    assert.equal(audit.summary.dynamicWorkerExpressionCount, 0);
    assert.equal(audit.summary.totalMissing, 0);

    const cli = runCli(['--check-worker-imports', dist, '--json']);
    assert.equal(cli.status, 0, cli.stderr || cli.stdout);
    assert.equal(JSON.parse(cli.stdout).ok, true);
  });
});

test('Turn 22AJ.3: Zero-worker build target (dist-pages shape) passes by default and fails with requireWorkerEntry', () => {
  withTempDir('cinder-t22aj-pages-', (tmp) => {
    const distPages = path.join(tmp, 'dist-pages');
    writeFiles(distPages, {
      'index.html': '<!doctype html><script type="module" src="./assets/portal-1.js"></script>',
      'asset-viewer.html': '<!doctype html><script type="module" src="./assets/viewer-1.js"></script>',
      'assets/portal-1.js': 'export const p = () => import("./shared-1.js");\n',
      'assets/viewer-1.js': 'import { x } from "./shared-1.js"; console.log(x);\n',
      'assets/shared-1.js': 'export const x = 1;\n',
    });

    const okRes = checkWorkerImports(distPages);
    assert.equal(okRes.ok, true, JSON.stringify(okRes.issues));
    assert.equal(okRes.hasWorkerEntry, false);
    assert.equal(okRes.zeroWorkerReferences, true);
    assert.equal(okRes.summary.workerEntryCount, 0);
    assert.equal(okRes.summary.workerReferenceCount, 0);

    const reqRes = checkWorkerImports(distPages, { requireWorkerEntry: true });
    assert.equal(reqRes.ok, false);
    assert.ok(reqRes.failureReasons.includes('missing_worker_entry'));
  });
});

test('Turn 22AJ.4: Rejects broken edges across all forms, traversal, symlinks, bare specifiers, static node builtins, bad URLs, and orphan workers', () => {
  withTempDir('cinder-t22aj-bad-', (tmp) => {
    const dist = path.join(tmp, 'dist');
    const outside = path.join(tmp, 'outside.js');
    fs.writeFileSync(outside, 'export const secret = 1;\n', 'utf8');
    writeFiles(dist, {
      'index.html': [
        '<!doctype html>',
        '<script type="module" src="./assets/main.js"></script>',
        '<script type="module" src="./assets/missing-html.js"></script>',
        '<script type="module">import "./assets/missing-inline.js";</script>',
      ].join('\n'),
      'assets/main.js': [
        'import "./missing-static.js";',
        'export { a } from "./missing-reexport.js";',
        'export * from "./missing-star.js";',
        'import("./missing-dyn.js");',
        'import(`./missing-tpl.js`);',
        'new Worker(new URL("./missing-w.js", import.meta.url), { type: "module" });',
        'new Worker("./missing-str-w.js");',
        'new URL("./missing-asset.wasm", import.meta.url);',
        'import.meta.resolve("./missing-res.js");',
        'import "../../outside.js";',
        'import "three";',
        'import "node:worker_threads";',
        'new URL("./relative-no-base.js");',
        'new Worker(new URL("./dyn-base-w.js", globalThis.unknownBase));',
        'new Worker(new URL("./classic-w.js", import.meta.url));',
        'new URL("./VoxelChunkWorker-raw.js", import.meta.url);',
        'new Worker(new URL("./cycle-a.js", import.meta.url));',
      ].join('\n'),
      'assets/classic-w.js': 'importScripts("./missing-script.js");\n',
      'assets/VoxelChunkWorker-raw.js': 'export const raw = 1;\n',
      'assets/VoxelChunkWorker-stale.js': 'self.onmessage = () => {};\n',
      'assets/unused-clean.js': 'export const unused = 1;\n',
      'assets/unused-broken.js': 'import "./gone-from-orphan.js";\n',
      'assets/cycle-a.js': 'new Worker(new URL("./cycle-b.js", import.meta.url));\n',
      'assets/cycle-b.js': 'new Worker(new URL("./cycle-a.js", import.meta.url));\n',
    });
    fs.symlinkSync(outside, path.join(dist, 'assets/escaped-link.js'));

    const res = checkWorkerImports(dist);
    assert.equal(res.ok, false);
    for (const expectedReason of [
      'missing_imports',
      'outside_root_references',
      'unresolved_bare_specifiers',
      'static_node_builtins',
      'invalid_urls',
      'unresolved_worker_url_base',
      'orphan_worker_files',
    ]) {
      assert.ok(res.failureReasons.includes(expectedReason), `expected ${expectedReason} in ${JSON.stringify(res.failureReasons)}`);
    }

    const missingSpecs = new Set(res.issues.missing.map((m) => m.specifier));
    for (const spec of [
      './assets/missing-html.js',
      './assets/missing-inline.js',
      './missing-static.js',
      './missing-reexport.js',
      './missing-star.js',
      './missing-dyn.js',
      './missing-tpl.js',
      './missing-w.js',
      './missing-str-w.js',
      './missing-asset.wasm',
      './missing-res.js',
      './missing-script.js',
      './gone-from-orphan.js',
    ]) {
      assert.ok(missingSpecs.has(spec), `expected missing specifier ${spec}`);
    }

    assert.ok(res.issues.outsideRoot.some((o) => o.specifier === '../../outside.js'));
    assert.ok(res.issues.outsideRoot.some((o) => o.reason === 'symlink_outside_root'));
    assert.ok(res.issues.unresolvedBare.some((b) => b.specifier === 'three'));
    assert.ok(res.issues.staticNodeBuiltins.some((n) => n.specifier === 'node:worker_threads'));
    assert.ok(res.issues.invalidUrls.some((u) => u.reason === 'relative_url_without_base'));
    assert.ok(res.issues.unresolvedWorkerUrlBases.some((w) => w.specifier === './dyn-base-w.js'));
    assert.deepEqual(res.orphans.workerFiles, ['assets/VoxelChunkWorker-stale.js']);
    assert.ok(res.orphans.otherJsFiles.includes('assets/unused-clean.js'));
    assert.ok(res.issues.standaloneWorkerUrlRefs.some((s) => s.resolved === 'assets/VoxelChunkWorker-raw.js'));
    assert.deepEqual(res.issues.workerCycles, [['assets/cycle-a.js', 'assets/cycle-b.js']]);

    // Clean orphan non-worker file passes when strictOrphans is false and fails when true.
    const cleanOrphanDist = path.join(tmp, 'clean-orphan');
    writeFiles(cleanOrphanDist, {
      'index.html': '<!doctype html><script type="module" src="./a.js"></script>',
      'a.js': 'export const a = 1;\n',
      'unused.js': 'export const u = 1;\n',
    });
    assert.equal(checkWorkerImports(cleanOrphanDist).ok, true);
    assert.equal(checkWorkerImports(cleanOrphanDist, { strictOrphans: true }).ok, false);

    // Importmap allows mapped bare specifier (both external and local).
    const mappedDist = path.join(tmp, 'mapped');
    writeFiles(mappedDist, {
      'index.html': [
        '<!doctype html>',
        '<script type="importmap">{"imports":{"three":"https://cdn.example/three.js","local-lib":"./vendor/lib.js"}}</script>',
        '<script type="module" src="./app.js"></script>',
      ].join('\n'),
      'app.js': 'import "three"; import "local-lib";\n',
      'vendor/lib.js': 'export const ok = true;\n',
    });
    const mappedRes = checkWorkerImports(mappedDist);
    assert.equal(mappedRes.ok, true, JSON.stringify(mappedRes.issues));
    assert.ok(mappedRes.external.some((e) => e.kind === 'importmap' && e.specifier === 'three'));
  });
});

test('Turn 22AJ.5: Handles relative bases, HTML <base href>, configured --base, legal externals, and WP-22G Node-guarded worker URLs', () => {
  withTempDir('cinder-t22aj-bases-', (tmp) => {
    const dist = path.join(tmp, 'dist');
    writeFiles(dist, {
      'sub/page.html': [
        '<!doctype html>',
        '<base href="../">',
        '<script type="module" src="assets/app.js"></script>',
      ].join('\n'),
      'assets/app.js': [
        'new Worker(new URL("./assets/doc-worker.js", document.baseURI));',
        'new Worker(new URL("nested-worker.js", new URL("../workers/", import.meta.url)));',
        'new URL("/dod/assets/origin-data.json", window.location.origin);',
        'new URL("https://cdn.example/lib.js");',
        'new URL("./rel.js", "https://cdn.example/base/");',
        'new URL("wss://relay.example/socket");',
        'import("https://cdn.example/ext.js");',
        'import("http://localhost:8080/local.js");',
        'import("//cdn.example/proto-rel.js");',
        'import("data:text/javascript,export const d=1");',
        'import("blob:https://example.com/uuid");',
        // WP-22G resolveNodeDefaultWorkerUrl + Node-guarded dynamic imports
        'function isNodeRuntime() { return typeof process !== "undefined" && Boolean(process.versions && process.versions.node) && typeof window === "undefined"; }',
        'async function resolveNodeDefaultWorkerUrl() {',
        '  const urlSpec = "node:" + "url";',
        '  const pathSpec = "node:" + "path";',
        '  const [u, p] = await Promise.all([import(/* @vite-ignore */ urlSpec), import(/* @vite-ignore */ pathSpec)]);',
        '  return u.pathToFileURL(p.join(p.dirname(u.fileURLToPath(import.meta.url)), "VoxelChunkWorker.js"));',
        '}',
        'async function loadWt() { const spec = "node:" + "worker_threads"; return import(/* @vite-ignore */ spec); }',
        'async function loadOs() { const spec = "node:" + "os"; return import(/* @vite-ignore */ spec); }',
        'export const preload = (dep, importer) => new URL(dep, importer).href;',
        'export const explicitWorker = (u) => new Worker(u, { type: "module" });',
        'export const explicitPack = (e) => import(/* @vite-ignore */ e.resolvedUrl);',
        'export const keep = [isNodeRuntime, resolveNodeDefaultWorkerUrl, loadWt, loadOs];',
      ].join('\n'),
      'assets/doc-worker.js': 'new URL("./origin-data.json", self.location.href);\n',
      'assets/origin-data.json': '{"ok":true}\n',
      'workers/nested-worker.js': 'export const ok = true;\n',
    });

    const okRes = checkWorkerImports(dist, { base: '/dod/' });
    assert.equal(okRes.ok, true, JSON.stringify(okRes.issues, null, 2));
    assert.equal(okRes.nodeRuntime.workerUrlHelpers.length, 1);
    assert.equal(okRes.nodeRuntime.workerUrlHelpers[0].guardedByNodeRuntime, true);
    const nodeBuiltins = new Set(okRes.nodeRuntime.dynamicNodeBuiltins.map((n) => n.specifier));
    assert.ok(nodeBuiltins.has('node:url'));
    assert.ok(nodeBuiltins.has('node:path'));
    assert.ok(nodeBuiltins.has('node:worker_threads'));
    assert.ok(nodeBuiltins.has('node:os'));
    assert.ok(okRes.external.some((e) => e.specifier === 'https://cdn.example/ext.js'));
    assert.ok(okRes.external.some((e) => e.specifier === '//cdn.example/proto-rel.js' && e.kind === 'protocol_relative'));
    assert.ok(okRes.external.some((e) => e.specifier === './rel.js' && e.kind === 'resolved_literal_base'));
    assert.equal(okRes.provenance.runtimeWorkerMessagingAndDisposal, 'unknown');

    // Wrong configured base rejects /dod/assets/origin-data.json.
    const wrongBase = checkWorkerImports(dist, { base: '/other/' });
    assert.equal(wrongBase.ok, false);
    assert.ok(wrongBase.issues.missing.some((m) => m.specifier === '/dod/assets/origin-data.json' && m.reason === 'outside_configured_base'));

    // CLI --base flag works.
    const cliOk = runCli(['--check-worker-imports', dist, '--base', '/dod/', '--json']);
    assert.equal(cliOk.status, 0, cliOk.stderr || cliOk.stdout);
    const cliBad = runCli(['--check-worker-imports', dist, '--base', '/other/', '--json']);
    assert.equal(cliBad.status, 1);

    // Nested HTML without <base> reports document_base missing with htmlEntry.
    const noBaseDist = path.join(tmp, 'no-base');
    writeFiles(noBaseDist, {
      'sub/page.html': '<!doctype html><script type="module" src="../assets/app.js"></script>',
      'assets/app.js': 'new Worker(new URL("./assets/missing-from-sub.js", document.baseURI));\n',
    });
    const noBaseRes = checkWorkerImports(noBaseDist);
    assert.equal(noBaseRes.ok, false);
    assert.equal(noBaseRes.issues.missing[0].htmlEntry, 'sub/page.html');
    assert.equal(noBaseRes.issues.missing[0].resolved, 'sub/assets/missing-from-sub.js');
  });
});

test('Turn 22AJ.6: Rejects empty, missing, non-directory, and invalid option/CLI inputs; combined --dist mode works', () => {
  withTempDir('cinder-t22aj-cli-', (tmp) => {
    const emptyDir = path.join(tmp, 'empty');
    fs.mkdirSync(emptyDir);
    const filePath = path.join(tmp, 'file.txt');
    fs.writeFileSync(filePath, 'hi', 'utf8');

    assert.equal(checkWorkerImports('').reason, 'invalid_dist_dir');
    assert.equal(checkWorkerImports(path.join(tmp, 'missing')).reason, 'dist_not_found');
    assert.equal(checkWorkerImports(filePath).reason, 'dist_not_directory');
    assert.equal(checkWorkerImports(emptyDir).reason, 'empty_artifact_dir');
    assert.equal(checkWorkerImports(emptyDir, { base: 'relative/not-allowed' }).reason, 'invalid_base');
    assert.equal(checkWorkerImports(emptyDir, { unknownOpt: true }).reason, 'invalid_options');
    const poisoned = JSON.parse('{"__proto__":{"x":1}}');
    assert.equal(checkWorkerImports(emptyDir, poisoned).reason, 'dangerous_key');

    assert.equal(runCli(['--check-worker-imports', emptyDir, '--json']).status, 1);
    assert.equal(runCli(['--check-worker-imports', path.join(tmp, 'missing'), '--json']).status, 1);
    assert.equal(runCli(['--check-worker-imports']).status, 1);

    // Combined --dist + --check-worker-imports fails when orphan worker is broken, omits workerImports when flag absent.
    const dist = path.join(tmp, 'dist');
    writeFiles(dist, {
      'index.html': '<!doctype html><script type="module" src="./assets/a.js"></script>',
      'assets/a.js': 'export const a = 1;\n',
      'assets/VoxelChunkWorker-1.js': 'import "./missing.js";\n',
    });
    const combined = runCli(['--dist', dist, '--check-worker-imports', dist, '--no-gzip', '--json']);
    assert.equal(combined.status, 1);
    const cRep = JSON.parse(combined.stdout);
    assert.equal(cRep.ok, false);
    assert.equal(cRep.dist.ok, true);
    assert.equal(cRep.workerImports.ok, false);
    assert.equal(cRep.workerImports.summary.totalMissing, 1);

    const distOnly = runCli(['--dist', dist, '--no-gzip', '--json']);
    assert.equal(distOnly.status, 0);
    assert.equal('workerImports' in JSON.parse(distOnly.stdout), false);
  });
});

test('Turn 22AJ.7: Three meshing paths stay separated and unsampled metrics stay unknown (null, never 0)', async () => {
  const offline = describeMeshingPaths();
  assert.deepEqual(
    offline.map((m) => m.id),
    ['meshWithBakedAO', 'buildGreedyVoxelGeometry', 'fastBuildGreedyGeometry']
  );
  for (const m of offline) {
    assert.equal(m.sampled, false);
    assert.equal(m.metrics.status, 'unknown');
    assert.equal(m.metrics.data, null);
    assert.equal(m.accounting.calls.status, 'unknown');
    assert.strictEqual(m.accounting.calls.value, null);
    assert.strictEqual(m.accounting.durationMs.value, null);
    assert.strictEqual(m.accounting.outputQuads.value, null);
    assert.strictEqual(m.accounting.outputTriangles.value, null);
    assert.strictEqual(m.accounting.outputVertices.value, null);
  }
  assert.ok(offline[0].instrumentation.threePhaseProbe.includes('pack-imports.mjs'));

  // Partial sample promotes only the sampled path; the other two remain unknown/null.
  const partial = describeMeshingPaths({
    meshing: {
      meshWithBakedAO: { calls: 7, durationMs: 2.5 },
    },
  });
  assert.equal(partial[0].sampled, true);
  assert.equal(partial[0].metrics.status, 'observed');
  assert.strictEqual(partial[0].accounting.calls.value, 7);
  assert.strictEqual(partial[0].accounting.durationMs.value, 2.5);
  assert.strictEqual(partial[0].accounting.outputQuads.value, null);
  assert.equal(partial[0].accounting.outputQuads.status, 'unknown');
  assert.equal(partial[1].sampled, false);
  assert.strictEqual(partial[1].accounting.calls.value, null);
  assert.equal(partial[2].sampled, false);
  assert.strictEqual(partial[2].accounting.calls.value, null);

  // Explicit zero is observed (distinct from unsampled null and empty {}).
  const explicitZero = describeMeshingPaths({
    meshing: {
      meshWithBakedAO: { calls: 0 },
      buildGreedyVoxelGeometry: {},
    },
  });
  assert.equal(explicitZero[0].sampled, true);
  assert.equal(explicitZero[0].accounting.calls.status, 'observed');
  assert.strictEqual(explicitZero[0].accounting.calls.value, 0);
  assert.equal(explicitZero[1].sampled, false);
  assert.equal(explicitZero[1].metrics.reason, 'empty_meshing_sample');
  assert.strictEqual(explicitZero[1].accounting.calls.value, null);

  // Invalid / poisoned samples never invoke getters, pollute prototype, or fabricate zeros.
  let getterHits = 0;
  const poisoned = {
    meshing: {
      get meshWithBakedAO() { getterHits += 1; return { calls: 99 }; },
      buildGreedyVoxelGeometry: { calls: -3 },
      fastBuildGreedyGeometry: JSON.parse('{"calls":1,"__proto__":{"polluted":true}}'),
    },
  };
  const bad = describeMeshingPaths(poisoned);
  assert.equal(getterHits, 0);
  assert.equal(({}).polluted, undefined);
  assert.equal(bad[0].metrics.reason, 'invalid_meshing_sample');
  assert.equal(bad[1].metrics.reason, 'invalid_meshing_sample_metric');
  assert.equal(bad[2].metrics.reason, 'invalid_meshing_sample');
  assert.ok(bad.every((m) => m.accounting.calls.value === null));

  // probePackDescriptor exposes 3-path coverage with null calls for uninstrumented meshers.
  const probed = await probePackDescriptor(
    { packId: 'stub_t22', domain: 'props', modulePath: './stub_t22/index.js' },
    {
      loadDescriptor: async () => {
        const g = new VoxelCraftGrid(2, 2, 2);
        g.set(0, 0, 0, 0x336699);
        g.meshWithBakedAO();
        return { packId: 'stub_t22', domain: 'props', entries: [] };
      },
    }
  );
  assert.equal(probed.ok, true);
  assert.equal(probed.meshingPathCoverage.meshWithBakedAO.status, 'observed');
  assert.equal(probed.meshingPathCoverage.meshWithBakedAO.calls, 1);
  assert.equal(probed.meshingPathCoverage.buildGreedyVoxelGeometry.status, 'unknown');
  assert.strictEqual(probed.meshingPathCoverage.buildGreedyVoxelGeometry.calls, null);
  assert.equal(probed.meshingPathCoverage.fastBuildGreedyGeometry.status, 'unknown');
  assert.strictEqual(probed.meshingPathCoverage.fastBuildGreedyGeometry.calls, null);
});

test('Turn 22AJ.8: Four budget systems list scope, owner, units, measurement source, and forbid double counting', async () => {
  const snap = await collectGpuBudgetSnapshot({ tier: 'standard', viewport: '1440x900', dpr: 2 });
  assert.equal(snap.ok, true);
  assert.equal(snap.accounting.systemCount, 4);
  assert.equal(snap.accounting.additiveAcrossSystems, false);
  assert.strictEqual(snap.accounting.combinedTotalBytes, null);
  assert.strictEqual(snap.accounting.combinedTotalDrawCalls, null);
  assert.deepEqual(
    snap.budgetSystems.map((s) => s.id),
    ['desktop_asset_runtime', 'render_budget', 'shader_quality', 'performance_and_culling_optimizer']
  );

  const byId = new Map(snap.budgetSystems.map((s) => [s.id, s]));
  for (const sys of snap.budgetSystems) {
    assert.ok(Array.isArray(sys.modules) && sys.modules.length > 0);
    assert.equal(typeof sys.owner, 'string');
    assert.equal(typeof sys.scope, 'string');
    assert.equal(sys.ceilings.isLiveMeasurement, false, `${sys.id} ceilings must not claim live measurement`);
    assert.equal(sys.measured.status, 'unknown', `${sys.id} offline live measurement must be unknown`);
    assert.strictEqual(sys.measured.value, null);
    assert.ok(Array.isArray(sys.nonAdditiveWith) && sys.nonAdditiveWith.length > 0);
  }

  // Distinct units & tier naming preserved.
  assert.equal(byId.get('desktop_asset_runtime').tierNaming.activeForRequestedTier, 'balanced');
  assert.equal(byId.get('desktop_asset_runtime').units.bytes, 'bytes');
  assert.equal(byId.get('render_budget').tierNaming.activeForRequestedTier, 'standard');
  assert.equal(byId.get('render_budget').units.maxEstimatedGpuMib, 'MiB');
  assert.equal(byId.get('shader_quality').tierNaming.activeForRequestedTier, 'MEDIUM');
  assert.equal(byId.get('shader_quality').units.relativeGpuCost, 'relative_weight');
  assert.equal(byId.get('shader_quality').ceilings.status, 'estimated');
  assert.equal(byId.get('performance_and_culling_optimizer').units.vramPoolSoftCapBytes, 'bytes');

  // Distance threshold divergence explicitly recorded (AssetCadence 35/95/240 vs Optimizer 28/56/105).
  assert.deepEqual(snap.accounting.distanceThresholdDivergences.assetCadenceMeters, {
    lod0Max: 35,
    lod1Max: 95,
    lod2Max: 240,
  });
  if (snap.performanceOptimizer.status === 'observed') {
    assert.deepEqual(snap.accounting.distanceThresholdDivergences.optimizerEntityLodMeters, {
      lod0Max: 28,
      lod1Max: 56,
      lod2Max: 105,
    });
  }

  // Low and high tiers also map cleanly.
  const low = await collectGpuBudgetSnapshot({ tier: 'low' });
  const high = await collectGpuBudgetSnapshot({ tier: 'high' });
  assert.equal(low.budgetSystems[0].tierNaming.activeForRequestedTier, 'low');
  assert.equal(high.budgetSystems[0].tierNaming.activeForRequestedTier, 'high');

  // Telemetry includes shaderQuality and performanceOptimizer.
  const tel = summarizeTelemetryAvailability();
  assert.equal(tel.shaderQuality.sample.status, 'unknown');
  assert.equal(tel.performanceOptimizer.sample.status, 'unknown');
  const telLive = summarizeTelemetryAvailability({
    shaderQuality: { tier: 'MEDIUM' },
    performanceOptimizer: { disposed: false },
  });
  assert.equal(telLive.shaderQuality.sample.status, 'observed');
  assert.equal(telLive.performanceOptimizer.sample.status, 'observed');

  // Text formatter renders 4-budget ledger & meshing accounting cleanly.
  const text = formatWorldCostText({
    ok: true,
    schemaVersion: 1,
    budgets: snap,
    meshingPaths: describeMeshingPaths(),
    telemetry: tel,
  });
  assert.match(text, /budgetSystems \(4, additive=false, ceilings!=live\):/);
  assert.match(text, /performance_and_culling_optimizer/);
  assert.match(text, /calls=unknown/);
});

test('Turn 22AJ.9: Module decomposition preserves all 21 legacy exports, keeps exact new export budget, and has zero cycles', () => {
  const expectedLegacyExports = [
    'WORLD_COST_SCHEMA_VERSION',
    'PROBE_SENTINEL',
    'DEFAULT_GZIP_LEVEL',
    'toPosix',
    'observed',
    'estimated',
    'unknown',
    'scanModuleImports',
    'parseHtmlEntry',
    'findStaticCycles',
    'inspectDist',
    'inspectSourceModules',
    'compareWorldCostReports',
    'probePackDescriptor',
    'inspectPackInSubprocess',
    'parseViewportOption',
    'collectGpuBudgetSnapshot',
    'describeMeshingPaths',
    'summarizeTelemetryAvailability',
    'comparePairedRenderSamples',
    'formatWorldCostText',
  ].sort();
  assert.deepEqual(Object.keys(worldCost).sort(), expectedLegacyExports);

  assert.deepEqual(Object.keys(worldCostImports).sort(), [
    'DEFAULT_GZIP_LEVEL',
    'checkWorkerImports',
    'findStaticCycles',
    'inspectDist',
    'inspectSourceModules',
    'parseHtmlEntry',
    'scanModuleImports',
    'toPosix',
  ]);
  assert.deepEqual(Object.keys(worldCostMeshing).sort(), [
    'PROBE_SENTINEL',
    'collectGpuBudgetSnapshot',
    'describeMeshingPaths',
    'estimated',
    'inspectPackInSubprocess',
    'observed',
    'parseViewportOption',
    'probePackDescriptor',
    'summarizeTelemetryAvailability',
    'unknown',
  ]);

  // Verify zero static cycles among the 3 modules and zero Three.js dependency in world-cost-imports.mjs.
  const files = ['world-cost.mjs', 'world-cost-imports.mjs', 'world-cost-meshing.mjs'];
  const edges = new Map();
  for (const f of files) {
    const src = fs.readFileSync(path.join(LIB_DIR, f), 'utf8');
    const scanned = scanModuleImports(src);
    edges.set(f, scanned.staticImports.filter((s) => s.startsWith('./world-cost')).map((s) => s.slice(2)));
    if (f === 'world-cost-imports.mjs') {
      assert.deepEqual(edges.get(f), []);
      assert.equal(src.includes('from \'three\'') || src.includes('from "three"'), false);
    }
    if (f === 'world-cost-meshing.mjs') {
      assert.deepEqual(edges.get(f), []);
    }
    if (f === 'world-cost.mjs') {
      assert.ok(src.split('\n').length < 3000, 'world-cost.mjs should be substantially smaller than original 4530 lines');
    }
  }
  assert.deepEqual(findStaticCycles(files, (f) => edges.get(f) || []), []);
});
