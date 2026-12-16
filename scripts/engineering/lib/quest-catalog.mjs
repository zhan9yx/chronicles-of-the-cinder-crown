import { readFileSync, readdirSync } from 'node:fs';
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


// Vite loads these two JSON globs in StorylineReading. Validate their joint
// namespace here too, including overlaps between individually valid files.
export function readStorySupplements(dir = new URL('quest_packs/', content)) {
  const storylines=[], sceneReadings=[];
  for (const name of readdirSync(dir).filter(n=>/^(storyline_|scene_reading_).*\.json$/.test(n)).sort()) {
    const data=JSON.parse(readFileSync(new URL(name,dir),'utf8'));
    if (name.startsWith('storyline_')) storylines.push(data);
    else {
      if (!Array.isArray(data)) throw Error('Expected an array of scene readings in '+name);
      sceneReadings.push(...data);
    }
  }
  return {storylines,sceneReadings};
}
