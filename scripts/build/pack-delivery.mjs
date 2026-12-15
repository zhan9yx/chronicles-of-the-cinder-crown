import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';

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

export function packDelivery(entry) {
  let root;
  return {
    name:'pack-delivery',apply:'build',
    configResolved(config) { root=config.root; },
    generateBundle(_,bundle) {
      const manifest=JSON.parse(readFileSync(resolve(root,'src/content/packs/manifest.json'),'utf8'));
      const {lazy,eager}=checkPackDelivery(bundle,entry,root,manifest.packs);
      console.log('[pack-delivery]',entry,lazy.length,'lazy,',eager.length,'static',eager.join(','));
    },
  };
}
