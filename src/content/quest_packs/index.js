import { collectQuestRequests } from '../../domain/quests/seed/QuestAssets.js';
import { validateTopology } from '../../domain/quests/seed/QuestTopology.js';
import exemplars from './seed_v3_exemplars_pack12.js';
import starter from './seed_unique_scenarios_pack01.js';
import { validateQuestPack } from '../../domain/quests/seed/SeedQuestSchema.js';

// Vite enumerates authored packs statically. The Node gate enumerates the same glob on disk.
export function registerQuestPacks(packs,refs) {
  const ids=new Set(), quests=[];
  for(const raw of packs) {
    const pack=validateQuestPack(raw,refs);
    for(const key of [pack.id,...pack.quests.map(q=>q.id)]) {
      if(ids.has(key)) throw Error('Duplicate quest or pack '+key);
      ids.add(key);
    }
    quests.push(...pack.quests);
  }
  collectQuestRequests(quests,refs);
  return validateTopology(quests);
}
const modules=import.meta.env ? import.meta.glob('./seed_*.js',{eager:true,import:'default'}) : {starter,exemplars};
export const seedQuestPacks=Object.values(modules);
export const seedQuests=registerQuestPacks(seedQuestPacks);
