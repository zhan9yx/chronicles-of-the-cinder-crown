import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { assetImpact } from '../scripts/engineering/lib/asset-impact.mjs';
import { DEFAULT_REPO_ROOT as root, DEFAULT_OUT_REL, scanModules } from '../scripts/engineering/scan-modules.mjs';

const dir = 'src/content/packs/';
const manifestPath = dir + 'manifest.json';
const a = dir + 'a/index.js', b = dir + 'b/index.js', c = dir + 'c/index.js';
const leaf = dir + 'a/draw.js', other = dir + 'b/draw.js';
const helper = dir + 'shared/finish.js', bridge = dir + 'b/material.js';
const pack = key => ({ packId: 'pack_' + key, modulePath: './' + key + '/index.js', enabled: true });
const manifest = { schemaVersion: 1, contractVersion: 1, packs: [pack('b'), pack('a')] };
const mod = (...staticImports) => ({ staticImports, dynamicImports: [], importedBy: [], digest: 'v1' });
const scan = changes => ({ modules: {
  [a]: mod(leaf), [leaf]: mod(), [b]: mod(other), [other]: mod(), ...changes,
} });
const inputs = overrides => ({
  before: scan(), after: scan(), changed: [leaf], manifest, previousManifest: manifest, ...overrides,
});
const plan = overrides => assetImpact(inputs(overrides));

function requiredChecks(result) {
  for (const gate of ['eng:packs', 'eng:routes', 'eng:atoms'])
    assert.ok(result.commands.includes('npm run ' + gate));
  const tests = result.commands.find(cmd => cmd.startsWith('node --test '));
  for (const name of ['asset-pipeline', 'atomic-interaction', 'route-c-c7-pack-consumer'])
    assert.ok(tests.includes(name + '.test.js'));
  assert.ok(!result.commands.some(cmd => /--fast|--emit-|--out\b/.test(cmd)));
}

function full(result) {
  assert.equal(result.mode, 'full');
  assert.ok(result.reasons.length);
  requiredChecks(result);
  assert.ok(result.commands.includes('npm run eng:v3-admission -- --strict-v3'));
  assert.ok(result.commands.includes('npm run eng:v3-scan -- --all-v3 --json'));
  assert.ok(result.commands.every(cmd => !cmd.includes('--pack ')));
}

function incremental(result, ids) {
  assert.equal(result.mode, 'incremental');
  assert.deepEqual(result.packs, ids);
  requiredChecks(result);
  assert.deepEqual(result.commands.filter(cmd => cmd.includes('--pack ')), ids.flatMap(id => [
    'npm run eng:v3-admission -- --pack ' + id + ' --strict-v3',
    'npm run eng:v3-scan -- --pack ' + id + ' --json',
  ]));
}

test('a leaf selects its exact entry despite duplicate basenames and repeated changes', () => {
  const result = plan({ changed: [leaf, leaf] });
  assert.deepEqual(Object.keys(result), ['mode', 'packs', 'paths', 'reasons', 'commands']);
  incremental(result, ['pack_a']);
  assert.deepEqual(result.paths, [leaf]);
  assert.deepEqual(result, plan());
  incremental(plan({ changed: [other] }), ['pack_b']);
});

test('content digests catch edits omitted by Git even with matching size and timestamp', () => {
  const before = scan(), after = scan();
  for (const graph of [before, after]) Object.assign(graph.modules[other], { byteSize: 12, mtimeMs: 3 });
  after.modules[other].digest = 'v2';
  const result = plan({ before, after, changed: [] });
  incremental(result, ['pack_b']);
  assert.deepEqual(result.paths, [other]);
  after.modules[other].digest = 'v1';
  after.modules[other].mtimeMs++;
  assert.equal(plan({ before, after, changed: [] }).mode, 'none');
});

test('transitive shared helper uses reverse, static and lazy edges, terminates cycles and is repeatable', () => {
  const graph = scan({
    [helper]: { ...mod(bridge), importedBy: [leaf] }, [bridge]: mod(helper),
  });
  graph.staticEdges = [{ from: b, to: bridge }];
  graph.dynamicImports = [{ from: a, isLiteral: true, resolved: other, kind: 'local-js' }];
  const input = inputs({ before: graph, after: graph, changed: [helper, 'docs/notes.md'] });
  const original = structuredClone(input);
  const first = assetImpact(input);
  incremental(first, ['pack_a', 'pack_b']);
  assert.deepEqual(assetImpact(input), first);
  assert.deepEqual(input, original);
  const reversed = { modules: Object.fromEntries(Object.entries(graph.modules).reverse()),
    staticEdges: graph.staticEdges, dynamicImports: graph.dynamicImports };
  assert.deepEqual(assetImpact({ ...input, after: reversed, changed: [...input.changed].reverse() }), first);
  incremental(plan({ before: graph, after: graph, changed: [other] }), ['pack_a', 'pack_b']);
});

test('an untracked new entry is localized only with a matching manifest record', () => {
  const after = scan({ [c]: mod() });
  const next = { ...manifest, packs: [...manifest.packs, pack('c')] };
  const result = plan({ after, changed: [c, manifestPath], manifest: next });
  incremental(result, ['pack_c']);
  assert.deepEqual(result.paths, [c, manifestPath]);
  full(plan({ after, changed: [c] }));
  full(plan({ manifest: next, changed: [manifestPath] }));
});

test('deleted leaf is found in the base, but an import still pointing at it forces a full scan', () => {
  const after = scan({ [a]: mod() });
  delete after.modules[leaf];
  const result = plan({ after, changed: [] });
  incremental(result, ['pack_a']);
  assert.deepEqual(result.paths, [leaf]);
  after.modules[a] = mod(leaf);
  full(plan({ after }));
});

test('a rename between two packs retains both paths even for identical bytes', () => {
  const moved = dir + 'b/renamed.js';
  const after = scan({ [a]: mod(), [b]: mod(other, moved), [moved]: mod() });
  delete after.modules[leaf];
  const result = plan({ after, changed: [moved] });
  incremental(result, ['pack_a', 'pack_b']);
  assert.deepEqual(result.paths, [leaf, moved]);
});

test('old graph contributes owners even if the helper still exists with fewer users', () => {
  const before = scan({ [leaf]: mod(helper), [other]: mod(helper), [helper]: mod() });
  const after = scan({ [leaf]: mod(helper), [helper]: mod() });
  incremental(plan({ before, after, changed: [helper] }), ['pack_a', 'pack_b']);
});

test('moving a manifest root or changing only its enabled flag keeps the ID and both gates', () => {
  const after = scan({ [c]: mod(leaf) });
  delete after.modules[a];
  const moved = { ...pack('a'), modulePath: './c/index.js' };
  incremental(plan({ after, changed: [], manifest: [moved, pack('b')] }), ['pack_a']);
  const disabled = { ...pack('b'), enabled: false };
  incremental(plan({ changed: [], manifest: [disabled, pack('a')] }), ['pack_b']);
  const removed = plan({ manifest: [pack('a')], changed: [manifestPath] });
  full(removed);
  assert.deepEqual(removed.packs, ['pack_a']);
});

test('a known row edit cannot explain a simultaneous change to global manifest settings', () => {
  const next = { ...manifest, packs: [pack('a'), { ...pack('b'), packVersion: '2.0.0' }] };
  incremental(plan({ manifest: next, changed: [manifestPath] }), ['pack_b']);
  full(plan({ manifest: { ...next, defaults: { lod: 1 } }, changed: [manifestPath] }));
});

test('only known documentation and clean trees skip checks, mixed edits retain the asset', () => {
  for (const changed of [[], ['README.md', 'docs/guide.md']]) {
    const result = plan({ changed });
    assert.equal(result.mode, 'none');
    assert.deepEqual(result.commands, []);
    assert.deepEqual(result.packs, []);
  }
  incremental(plan({ changed: ['docs/guide.md', leaf] }), ['pack_a']);
  full(plan({ before: null, changed: ['docs/guide.md'] }));
});

test('opaque dependencies anywhere in either pack closure can hide users of the changed leaf', () => {
  for (const dep of [
    { isLiteral: false, resolved: null, expression: 'path' },
    { isLiteral: false, resolved: leaf, expression: 'computed' },
    { isLiteral: true, resolved: helper, exists: false },
  ]) {
    const graph = scan({ [other]: { ...mod(), dynamicImports: [dep] } });
    full(plan({ before: graph }));
    full(plan({ after: graph }));
  }
  full(plan({ after: { ...scan(), unresolvedImports: [{ from: other, specifier: './missing.js' }] } }));
  const lazy = scan({ [other]: { ...mod(), dynamicImports: [{ isLiteral: true, resolved: leaf }] } });
  incremental(plan({ after: lazy }), ['pack_a', 'pack_b']);
});

test('gate files, build config, unowned sources and shared kernels cannot be narrowed', () => {
  for (const path of [
    'scripts/engineering/check-atomic-assets.mjs', 'docs/voxel_v3_waves/wave_schedule.json',
    'docs/engineering/astra_turn10b_fleet.json', 'package.json', 'vite.pages.config.js',
    'src/contracts/validators.js', 'src/registry/PolymorphicBaseClasses.js', dir + 'PackLoader.js',
    'src/core/VoxelCraftKernel.js', 'src/core/VoxelV3SurfaceCraft.js',
  ]) {
    const graph = scan({ [leaf]: mod(path), [path]: mod() });
    full(plan({ before: graph, after: graph, changed: [leaf, path] }));
  }
  full(plan({ changed: ['src/unknown.js', leaf] }));
});

test('incomplete snapshots, malformed paths and unsafe or ambiguous manifests fail closed', () => {
  for (const input of [
    { before: null }, { after: null }, { before: {} }, { previousManifest: undefined },
    { changed: null }, { changed: ['../docs/skip.md'] }, { changed: [manifestPath] },
    { after: { ...scan(), summary: { totalJsFiles: 20 } } }, { after: scan({ [leaf]: null }) },
    { manifest: [pack('a'), pack('a')] }, { manifest: [pack('a'), { ...pack('a'), packId: 'duplicate' }] },
    { manifest: [{ ...pack('a'), modulePath: './../other.js' }] },
    { manifest: [{ ...pack('a'), packId: 'invalid id && echo unsafe' }] },
    { manifest: { ...manifest, contractVersion: 2 } },
  ]) {
    const result = plan(input);
    full(result);
    assert.ok(result.commands.every(cmd => !cmd.includes('unsafe')));
  }
});

test('real scanner inventory maps a production leaf and ignores unrelated runtime dynamic imports', () => {
  const live = JSON.parse(readFileSync(join(root, manifestPath)));
  const graph = scanModules({ root });
  const changed = [dir + 'maritime/vessels.js'];
  const before = JSON.stringify(graph.modules[changed[0]]);
  incremental(assetImpact({ before: graph, after: graph, changed, manifest: live, previousManifest: live }),
    ['pack_c2_maritime_vessels_islands']);
  const entries = live.packs.map(row => dir + row.modulePath.slice(2));
  const all = assetImpact({ before: graph, after: graph, changed: entries, manifest: live, previousManifest: live });
  incremental(all, live.packs.map(row => row.packId).sort());
  assert.equal(JSON.stringify(graph.modules[changed[0]]), before);
});

const command = (name, ...args) => execFileSync(name, args, { cwd: root, encoding: 'utf8' }).trim();
const git = (...args) => command('git', '--no-optional-locks', ...args);
const cli = base => JSON.parse(command(process.execPath, 'scripts/engineering/plan-asset-checks.mjs',
  '--base', base, '--json'));

test('CLI uses the real base and untracked paths without changing the index or writing an inventory', () => {
  const head = git('rev-parse', 'HEAD');
  const index = resolve(root, git('rev-parse', '--git-path', 'index'));
  const inventory = join(root, DEFAULT_OUT_REL);
  const state = () => ({
    status: git('status', '--porcelain', '-z', '--untracked-files=all'),
    index: readFileSync(index), inventory: existsSync(inventory) ? readFileSync(inventory) : null,
  });
  const initial = state();
  const result = cli(head.slice(0, 10));
  const untracked = git('ls-files', '--others', '--exclude-standard', '-z', '--', '.', ':(exclude)node_modules');
  for (const file of untracked.split('\0').filter(Boolean)) assert.ok(result.paths.includes(file));
  assert.ok(!result.reasons.some(reason => /unknown base|cannot read|unresolved dependency/.test(reason)));
  assert.deepEqual(state(), initial);
});

test('CLI never substitutes HEAD for an unknown commit', () => {
  const result = cli('0'.repeat(40));
  full(result);
  assert.ok(result.reasons.includes('unknown base'));
});
