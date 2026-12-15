import { readdirSync } from 'node:fs';
import manifest from '../../../src/content/packs/manifest.json' with {type:'json'};

const content = new URL('../../../src/content/', import.meta.url);

/** Use the same authored glob as Vite, including packs outside Node's small runtime fixture. */
export async function loadQuestCatalog() {
  const dir = new URL('quest_packs/', content);
  const sources = new Map(), refs = new Map();
  for (const name of readdirSync(dir).filter(name => /^seed_.*\.js$/.test(name)).sort())
    sources.set(name, (await import(new URL(name, dir))).default);
  if (!sources.size) throw Error('Empty quest registry');
  for (const p of manifest.packs) {
    if (p.enabled === false) continue;
    const mod = await import(new URL('packs/'+p.modulePath, content));
    for (const e of (mod.pack || mod.default).entries) {
      if (typeof e.buildVisual === 'function') refs.set(e.assetId ?? e.id, p.packId);
    }
  }
  return {sources, packs:[...sources.values()], refs};
}
