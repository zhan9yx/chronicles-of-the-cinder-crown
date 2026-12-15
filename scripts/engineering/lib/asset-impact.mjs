import { findReachableModules } from '../scan-modules.mjs';

const directory = 'src/content/packs/';
const manifestPath = directory + 'manifest.json';
const sorted = values => [...values].sort();
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const safePath = path => typeof path === 'string' && !/[\\\0]/.test(path) &&
  path.split('/').every(part => part && part !== '.' && part !== '..');
const documentation = path => /^(?:docs\/.+|README|CHANGELOG|CONTRIBUTING)\.md$/i.test(path);
const infrastructure = /^(?:src\/(?:core|contracts|registry)\/|src\/content\/packs\/(?:PackLoader|PackRegistry|index)\.js$)/;
const gate = /^(?:scripts\/|docs\/(?:engineering|voxel_v3(?:_waves)?)\/|\.github\/|(?:package(?:-lock)?\.json|vite(?:\.pages)?\.config\.js)$)/;

// Development feedback only. The release checklist and visual review always apply.
function checks(mode, packs) {
  if (mode === 'none') return [];
  const commands = ['npm run eng:packs', 'npm run eng:routes', 'npm run eng:atoms'];
  if (mode === 'full') {
    commands.push('npm run eng:v3-admission -- --strict-v3', 'npm run eng:v3-scan -- --all-v3 --json',
      'node scripts/engineering/inspect-fused-assets.mjs --all --json');
  } else {
    for (const id of packs) {
      commands.push('npm run eng:v3-admission -- --pack ' + id + ' --strict-v3',
        'npm run eng:v3-scan -- --pack ' + id + ' --json');
    }
  }
  commands.push('node --test tests/asset-pipeline.test.js tests/atomic-interaction.test.js ' +
    'tests/asset-nextgen-runtime.test.js tests/wp/I7/route-c-c7-pack-consumer.test.js');
  return commands;
}

// Do not import the live registry here. A broken checkout must still yield a full plan.
function catalog(manifest, reject) {
  const rows = Array.isArray(manifest) ? manifest : manifest?.packs;
  const byId = new Map(), entries = new Map();
  if (!Array.isArray(rows) || ['schemaVersion', 'contractVersion'].some(key =>
    Object.hasOwn(manifest, key) && manifest[key] !== 1)) {
    reject('invalid manifest');
    return { byId, entries };
  }
  for (const row of rows) {
    const id = row?.packId, path = row?.modulePath ?? row?.path;
    if (typeof id !== 'string' || !/^[a-z0-9][a-z0-9_.:-]{1,95}$/.test(id) || byId.has(id) ||
        typeof path !== 'string' || !/^\.\/[a-zA-Z0-9._/-]+\.m?js$/.test(path) || !safePath(path.slice(2))) {
      reject('invalid or duplicate manifest entry');
      continue;
    }
    const file = directory + path.slice(2);
    if (entries.has(file)) reject('ambiguous entry ' + file);
    // Both V3 gates iterate the whole manifest, including disabled records.
    entries.set(file, id);
    byId.set(id, row);
  }
  const { packs, ...metadata } = Array.isArray(manifest) ? {} : manifest;
  return { byId, entries, metadata };
}

// scan-modules records static imports in both directions. Include literal lazy
// edges in both maps too. A variable import in ANY pack can conceal a shared
// dependency, even when a different pack is the only known user of the edit.
function graphOf(scan, entries, reject) {
  const modules = scan?.modules;
  const tables = [scan?.staticEdges, scan?.dynamicImports, scan?.unresolvedImports];
  if (!record(modules) || tables.some(rows => rows !== undefined && !Array.isArray(rows))) {
    reject('missing module graph');
    return null;
  }
  const files = Object.keys(modules);
  if (scan.summary?.totalJsFiles !== undefined && scan.summary.totalJsFiles !== files.length)
    reject('incomplete module graph');
  const forward = new Map(files.map(file => [file, new Set()]));
  const reverse = new Map(files.map(file => [file, new Set()]));
  const uncertain = new Set();
  function unknown(from) {
    if (forward.has(from)) uncertain.add(from);
    else reject('unknown importer');
  }
  function edge(from, to) {
    if (!forward.has(from)) return reject('missing importer ' + from);
    if (!reverse.has(to)) return unknown(from);
    forward.get(from).add(to);
    reverse.get(to).add(from);
  }
  function dynamic(from, dep) {
    if (!dep || dep.isLiteral === false || dep.exists === false ||
        dep.kind === 'dynamic-expression' || dep.kind === 'unresolved') {
      unknown(from);
    } else if (dep.kind !== 'external') {
      edge(from, dep.resolved);
    }
  }
  for (const file of files) {
    const mod = modules[file];
    if (!safePath(file) || !record(mod) || (mod.path !== undefined && mod.path !== file) ||
        [mod.staticImports, mod.importedBy, mod.dynamicImports].some(v => v !== undefined && !Array.isArray(v)) ||
        !(mod.staticImports || mod.importedBy || scan.staticEdges)) {
      reject('invalid module ' + file);
      continue;
    }
    for (const target of mod.staticImports ?? []) edge(file, target);
    for (const caller of mod.importedBy ?? []) edge(caller, file);
    for (const dep of mod.dynamicImports ?? []) dynamic(file, dep);
  }
  for (const dep of scan.staticEdges ?? []) edge(dep?.from, dep?.to);
  for (const dep of scan.dynamicImports ?? []) dynamic(dep?.from, dep);
  for (const dep of scan.unresolvedImports ?? []) unknown(dep?.from);
  for (const file of entries.keys()) {
    if (!forward.has(file)) reject('missing entry ' + file);
    for (const path of findReachableModules(file, forward)) {
      if (uncertain.has(path)) reject('unresolved dependency in ' + path);
    }
  }
  return { modules, reverse, entries };
}

/**
 * before/after are scan-modules inventories, optionally carrying a content
 * digest per module. changed contains repo-relative paths (both ends of moves).
 * Affected pack IDs and changed paths are sorted independently of traversal order.
 */
export function assetImpact({ before, after, changed, manifest, previousManifest }) {
  const paths = new Set(), reasons = new Set(), affected = new Set();
  let full = false;
  function reject(reason) {
    full = true;
    reasons.add(reason);
  }
  function result(mode, ids) {
    const packs = sorted(ids);
    return { mode, packs, paths: sorted(paths), reasons: sorted(reasons), commands: checks(mode, packs) };
  }

  if (!Array.isArray(changed)) reject('unknown changes');
  else for (const path of changed) {
    if (!safePath(path)) reject('invalid change path');
    else paths.add(path);
  }
  const current = catalog(manifest, reject);
  if (!before) reject('unknown base');
  else if (!after) reject('unknown working tree');
  if (full) return result('full', current.byId.keys());
  const previous = catalog(previousManifest, reject);
  if (record(previousManifest) && record(manifest) &&
      JSON.stringify(previous.metadata) !== JSON.stringify(current.metadata)) {
    paths.add(manifestPath);
    reject('manifest metadata changed');
  }
  const old = graphOf(before, previous.entries, reject);
  const next = graphOf(after, current.entries, reject);
  if (!old || !next) return result('full', current.byId.keys());

  for (const path of new Set([...old.reverse.keys(), ...next.reverse.keys()])) {
    const a = old.modules[path], b = next.modules[path];
    if (!a || !b || a.digest !== b.digest) paths.add(path);
  }
  for (const id of new Set([...previous.byId.keys(), ...current.byId.keys()])) {
    const a = previous.byId.get(id), b = current.byId.get(id);
    if (JSON.stringify(a) === JSON.stringify(b)) continue;
    paths.add(manifestPath);
    if (!b) reject('removed pack ' + id);
    else {
      affected.add(id);
      reasons.add('manifest changed for ' + id);
    }
  }
  if (paths.has(manifestPath) && !affected.size) reject('unattributed manifest change');

  for (const path of paths) {
    if (path === manifestPath || documentation(path)) continue;
    if (gate.test(path)) {
      reject('gate or configuration ' + path);
      continue;
    }
    if (infrastructure.test(path)) {
      reject('shared infrastructure ' + path);
      continue;
    }
    let found = false;
    for (const graph of [old, next]) {
      for (const importer of findReachableModules(path, graph.reverse)) {
        const id = graph.entries.get(importer);
        if (!id) continue;
        found = true;
        affected.add(id);
        reasons.add(path + ' -> ' + id);
      }
    }
    if (!found) reject('outside proven pack dependencies ' + path);
  }
  if (full) return result('full', current.byId.keys());
  if (affected.size) return result('incremental', affected);
  reasons.add(paths.size ? 'documentation only' : 'no changes');
  return result('none', []);
}
