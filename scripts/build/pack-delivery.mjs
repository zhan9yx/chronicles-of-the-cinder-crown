import { createHash } from 'node:crypto';
import { dirname, extname, isAbsolute, relative, resolve, sep } from 'node:path';
import { readFileSync, realpathSync, statSync } from 'node:fs';

export const ASSET_DELIVERY_RECEIPT = 'asset-delivery.v1.json';
export const WEARABLE_PREVIEW_ENTRY = 'src/avatar/WearablePreview.js';

const IMPORT_SPEC_RE =
  /(?:\b(?:import|export)\s+(?:[^'"`;]{0,4000}?\s+from\s+)?|\bimport\s*\(\s*)(['"])(\.\.?\/[^'"]+)\1/g;

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

function projectPath(root, absPath) {
  const rel = relative(root, absPath).split(sep).join('/');
  return !rel || rel === '..' || rel.startsWith('../') || isAbsolute(rel) ? null : rel;
}

function computeLocalSource(root, entry, fileCache) {
  const files = new Map();
  const pending = [entry];
  while (pending.length > 0) {
    const absPath = pending.pop();
    const relPath = projectPath(root, absPath);
    if (!relPath || files.has(relPath)) continue;
    let record = fileCache.get(absPath);
    if (!record) {
      const bytes = readFileSync(absPath);
      const deps = [];
      if (['.js', '.mjs'].includes(extname(absPath))) {
        for (const match of bytes.toString('utf8').matchAll(IMPORT_SPEC_RE)) {
          const target = resolve(dirname(absPath), match[2]);
          const candidates = extname(target)
            ? [target]
            : [target, `${target}.js`, `${target}.mjs`, `${target}.json`, resolve(target, 'index.js')];
          const found = candidates.find((candidate) => statSync(candidate, { throwIfNoEntry: false })?.isFile());
          if (found) deps.push(found);
        }
      }
      record = { hash: sha256(bytes), deps };
      fileCache.set(absPath, record);
    }
    files.set(relPath, record.hash);
    pending.push(...record.deps);
  }
  return files;
}

function sortedSources(files) {
  return [...files].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
}

/** Exact local source snapshot from the manifest entry through relative module imports. */
export function computeDropInPackSource(root, packRecord, fileCache = new Map()) {
  const entry = resolve(root, 'src/content/packs', packRecord.modulePath);
  const files = computeLocalSource(root, entry, fileCache);
  const digest = sha256(JSON.stringify([
    packRecord.packId, packRecord.domain, packRecord.modulePath, sortedSources(files),
  ]));
  return { digest, files };
}

export function computeWearablePreviewDigest(root, fileCache = new Map()) {
  const files = computeLocalSource(root, resolve(root, WEARABLE_PREVIEW_ENTRY), fileCache);
  return sha256(JSON.stringify(sortedSources(files)));
}

// A passing source-tree import does not prove the same module ships in the app.
// Walk the emitted graph from the relevant HTML input, not just all bundle keys.
export function checkPackDelivery(bundle,entry,root,packs) {
  const chunks=Object.values(bundle).filter(c=>c.type==='chunk');
  const start=chunks.find(c=>c.isEntry && c.facadeModuleId===resolve(root,entry));
  if (!start) throw Error('Missing build entry '+entry);
  function reachable(includeLazy) {
    const seen=new Set(),modules=new Set();
    function walk(chunk) {
      if (!chunk || seen.has(chunk.fileName)) return;
      seen.add(chunk.fileName);
      for (const id of Object.keys(chunk.modules)) modules.add(id);
      for (const file of chunk.imports) walk(bundle[file]);
      if (includeLazy) for (const file of chunk.dynamicImports) walk(bundle[file]);
    }
    walk(start);
    return modules;
  }
  const startup=reachable(false), all=reachable(true);
  const eager=[],lazy=[],missing=[];
  for (const p of packs) {
    if (p.enabled===false) continue;
    const id=resolve(root,'src/content/packs',p.modulePath);
    (!all.has(id)?missing:startup.has(id)?eager:lazy).push(p.packId);
  }
  if (missing.length) throw Error('Unreachable pack entries from '+entry+' '+missing.join(','));
  return {entry,eager,lazy};
}

export function buildAssetDeliveryReceipt(bundle, entry, root, packs, checked) {
  const start = Object.values(bundle).find((c) => c.type === 'chunk' && c.isEntry && c.facadeModuleId === resolve(root, entry));
  const html = bundle[entry];
  if (html?.type !== 'asset') throw new Error(`Missing emitted asset page ${entry}`);
  const chunks = {};
  const files = new Map();
  const pending = [start.fileName];
  while (pending.length > 0) {
    const name = pending.pop();
    if (Object.hasOwn(chunks, name)) continue;
    const chunk = bundle[name];
    if (chunk?.type !== 'chunk') throw new Error(`Missing emitted asset chunk ${name}`);
    const modules = [];
    for (const [id, info] of Object.entries(chunk.modules)) {
      const rel = projectPath(root, id);
      if (!(rel?.startsWith('src/content/packs/') || rel === WEARABLE_PREVIEW_ENTRY) || !(info.renderedLength > 0)) continue;
      modules.push(rel);
      if (!files.has(rel)) files.set(rel, []);
      files.get(rel).push(name);
    }
    const imports = chunk.imports.filter((file) => bundle[file]?.type === 'chunk');
    const dynamicImports = chunk.dynamicImports.filter((file) => bundle[file]?.type === 'chunk');
    chunks[name] = { sha256: sha256(chunk.code), imports, dynamicImports, modules: modules.sort() };
    pending.push(...imports, ...dynamicImports);
  }
  const fileCache = new Map();
  const packRecords = {};
  const lazy = new Set(checked.lazy);
  for (const pack of packs) {
    if (pack.enabled === false) continue;
    const modulePath = projectPath(root, resolve(root, 'src/content/packs', pack.modulePath));
    packRecords[pack.packId] = {
      modulePath,
      lazy: lazy.has(pack.packId),
      chunks: files.get(modulePath) ?? [],
      sourceDigest: computeDropInPackSource(root, pack, fileCache).digest,
    };
  }
  const wearableChunks = files.get(WEARABLE_PREVIEW_ENTRY);
  const wearablePreview = wearableChunks
    ? { chunks: wearableChunks, sourceDigest: computeWearablePreviewDigest(root, fileCache) }
    : null;
  return {
    version: 1, entry, entryChunk: start.fileName, entrySha256: sha256(html.source),
    manifestSha256: sha256(readFileSync(resolve(root, 'src/content/packs/manifest.json'))),
    packs: packRecords, chunks, wearablePreview,
  };
}

export function packDelivery(entry) {
  let root;
  const loadedSource = new Map();
  return {
    name:'pack-delivery',apply:'build',
    configResolved(config) { root=realpathSync(config.root); },
    buildStart() { loadedSource.clear(); },
    transform(_code, id) {
      const rel = projectPath(root, id);
      if (entry !== 'asset-viewer.html' || !['src/', 'data/characters/'].some((dir) => rel?.startsWith(dir)) ||
        !['.js', '.json', '.mjs'].includes(extname(id))) return;
      loadedSource.set(id, sha256(readFileSync(id)));
    },
    generateBundle: {
      order: 'post',
      handler(_,bundle) {
        const manifest=JSON.parse(readFileSync(resolve(root,'src/content/packs/manifest.json'),'utf8'));
        const checked=checkPackDelivery(bundle,entry,root,manifest.packs);
        const {lazy,eager}=checked;
        if (entry === 'asset-viewer.html') {
          for (const [id, digest] of loadedSource) {
            if (digest !== sha256(readFileSync(id))) throw new Error(`Asset source changed during delivery verification: ${projectPath(root, id)}`);
          }
          const receipt = buildAssetDeliveryReceipt(bundle, entry, root, manifest.packs, checked);
          this.emitFile({ type: 'asset', fileName: ASSET_DELIVERY_RECEIPT, source: `${JSON.stringify(receipt)}\n` });
        }
        console.log('[pack-delivery]',entry,lazy.length,'lazy,',eager.length,'static',eager.join(','));
      },
    },
  };
}
