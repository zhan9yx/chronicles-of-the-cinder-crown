#!/usr/bin/env node
// node scripts/engineering/plan-asset-checks.mjs --base <sha> --json
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { lstatSync, readdirSync, readFileSync } from 'node:fs';
import { join, posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { DEFAULT_REPO_ROOT as root, parseModuleImports } from './scan-modules.mjs';
import { assetImpact } from './lib/asset-impact.mjs';

const manifestPath = 'src/content/packs/manifest.json';
const relevant = path => path === manifestPath || /\.m?js$/.test(path);

function git(...args) {
  return execFileSync('git', ['--no-optional-locks', '--no-replace-objects', ...args], {
    cwd: root, maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_NO_LAZY_FETCH: '1' },
  });
}

const list = (...args) => git(...args).toString().split('\0').filter(Boolean);

function baseFiles(commit) {
  const files = new Map();
  for (const line of list('ls-tree', '-rz', commit, '--', 'src')) {
    const tab = line.indexOf('\t'), path = line.slice(tab + 1);
    if (!relevant(path)) continue;
    const [mode, type, digest] = line.slice(0, tab).split(' ');
    if (type !== 'blob' || !mode.startsWith('100')) throw Error('unsupported base file ' + path);
    files.set(path, digest);
  }
  return files;
}

// Match Git's blob identity without touching its object store or index.
function workingFiles(algorithm) {
  const files = new Map();
  function walk(dir) {
    for (const item of readdirSync(join(root, dir), { withFileTypes: true })) {
      if (['.git', 'node_modules', 'dist'].includes(item.name)) continue;
      const path = dir + '/' + item.name;
      if (item.isDirectory()) walk(path);
      else if (!item.isFile()) throw Error('unsupported working file ' + path);
      else if (relevant(path)) {
        const bytes = readFileSync(join(root, path));
        const digest = createHash(algorithm).update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
        files.set(path, { digest, bytes });
      }
    }
  }
  if (!lstatSync(join(root, 'src')).isDirectory()) throw Error('invalid source root');
  walk('src');
  return files;
}

// Re-resolve scanner specifiers in the corresponding snapshot. A deleted
// target or a new file shadowing an index must never change the *old* graph.
function targetFor(files, from, specifier) {
  if (typeof specifier !== 'string') return null;
  const path = specifier.startsWith('/') ? posix.normalize(specifier.slice(1)) :
    posix.join(posix.dirname(from), specifier);
  const candidates = posix.extname(path) ? [path] : [path, path + '.js', path + '/index.js'];
  return candidates.find(target => files.has(target) && target !== manifestPath) ?? null;
}

function inventory(files, source) {
  const modules = Object.create(null), unresolvedImports = [];
  for (const path of files.keys()) {
    if (path === manifestPath) continue;
    const { digest, imports, opaque } = source(path);
    const row = { digest, staticImports: [], dynamicImports: [] };
    modules[path] = row;
    if (opaque) unresolvedImports.push({ from: path });
    for (const dep of [...imports.staticImports, ...imports.dynamicImports]) {
      const { specifier, isLiteral } = dep;
      if (isLiteral !== false && specifier === 'three') continue;
      const local = /^(?:\.{1,2})?\//.test(specifier);
      const resolved = local && targetFor(files, path, specifier);
      if (!resolved || isLiteral === false) unresolvedImports.push({ from: path });
      else if (isLiteral) row.dynamicImports.push({ resolved, isLiteral });
      else row.staticImports.push(resolved);
    }
  }
  return { modules, unresolvedImports };
}

function parse(path, digest, bytes) {
  const source = bytes.toString('utf8');
  // The ESM scanner cannot expand glob patterns, worker URLs or CommonJS.
  const opaque = /\bimport\s*\.\s*meta\b|\bnew\s+(?:Worker|URL)\s*\(|\brequire\s*\(/.test(source);
  return { digest, imports: parseModuleImports(source, path, root), opaque };
}

function plan(base) {
  const input = { changed: [] };
  let commit;
  if (/^[a-f0-9]{4,64}$/i.test(base ?? '')) {
    try {
      const id = git('rev-parse', '--verify', '--end-of-options', base + '^{commit}').toString().trim();
      if (id.startsWith(base.toLowerCase())) commit = id;
    } catch {
      // Unknown or ambiguous abbreviated SHA. Never silently substitute HEAD.
    }
  }
  let stage = 'working tree';
  try {
    const current = workingFiles(commit?.length === 64 ? 'sha256' : 'sha1');
    input.manifest = JSON.parse(current.get(manifestPath).bytes);
    if (!commit) return assetImpact(input);
    stage = 'Git changes';
    // --no-renames deliberately reports both paths. Include staged, unstaged
    // and untracked inputs, excluding the dependency directory itself.
    input.changed.push(
      ...list('diff', '--no-ext-diff', '--no-textconv', '--no-renames', '--name-only', '-z', commit, '--'),
      ...list('ls-files', '--others', '--exclude-standard', '-z', '--', '.', ':(exclude)node_modules'),
    );
    stage = 'base tree';
    const previous = baseFiles(commit);
    const readBase = path => git('cat-file', 'blob', previous.get(path));
    const same = path => previous.has(path) && previous.get(path) === current.get(path)?.digest;
    if (!same(manifestPath)) input.changed.push(manifestPath);
    input.previousManifest = same(manifestPath) ? input.manifest : JSON.parse(readBase(manifestPath));
    stage = 'module graph';
    const parsed = new Map();
    input.after = inventory(current, path => {
      const { digest, bytes } = current.get(path);
      const row = parse(path, digest, bytes);
      if (same(path)) parsed.set(path, row);
      return row;
    });
    input.before = inventory(previous, path => parsed.get(path) ?? parse(path, previous.get(path), readBase(path)));
  } catch {
    const fallback = assetImpact(input);
    fallback.reasons = ['cannot read ' + stage];
    return fallback;
  }
  return assetImpact(input);
}

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { base: { type: 'string' }, json: { type: 'boolean' } } });
  const result = plan(values.base);
  if (values.json) console.log(JSON.stringify(result));
  else console.log([result.mode, ...result.reasons, ...result.commands].join('\n'));
}
