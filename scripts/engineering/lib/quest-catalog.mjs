import { readdirSync } from 'node:fs';
import { loadAssetCatalog } from './asset-catalog.mjs';

const content = new URL('../../../src/content/', import.meta.url);

/** Use the same authored glob as Vite, including packs outside Node's small runtime fixture. */
export async function loadQuestCatalog(assets) {
  const dir = new URL('quest_packs/', content);
  const sources = new Map();
  for (const name of readdirSync(dir).filter(name => /^seed_.*\.js$/.test(name)).sort())
    sources.set(name, (await import(new URL(name, dir))).default);
  if (!sources.size) throw Error('Empty quest registry');
  const {refs}=assets ?? await loadAssetCatalog();
  return {sources, packs:[...sources.values()], refs};
}
