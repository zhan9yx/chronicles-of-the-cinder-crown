import starter from './seed_unique_scenarios_pack01.js';
import { validateQuestPack } from '../../domain/quests/seed/SeedQuestSchema.js';

// Vite enumerates authored packs statically. The Node gate enumerates the same glob on disk.
export function registerQuestPacks(packs,refs) {
  const ids=new Set(), quests=[];
  for(const pack of packs) {
    validateQuestPack(pack,refs);
    for(const key of [pack.id,...pack.quests.map(q=>q.id)]) {
      if(ids.has(key)) throw Error('Duplicate quest or pack '+key);
      ids.add(key);
    }
    quests.push(...pack.quests);
  }
  // Expand from stories without a prerequisite. A closed chain cannot start itself.
  const pending=new Set(quests), produced=new Set();
  while (pending.size) {
    const before=pending.size;
    for (const q of pending) {
      if (q.triggerSpec.afterHook && !produced.has(q.triggerSpec.afterHook)) continue;
      pending.delete(q);
      for (const stage of q.stages) {
        const hook=stage.aftermath?.spawnFollowupHook;
        if (hook) produced.add(hook);
      }
    }
    if (pending.size===before) {
      const hooks=[...pending].map(q=>q.triggerSpec.afterHook);
      throw Error('Unknown follow-up hook or circular dependency '+hooks.join(', '));
    }
  }
  return quests;
}
const modules=import.meta.env ? import.meta.glob('./seed_*.js',{eager:true,import:'default'}) : {starter};
export const seedQuestPacks=Object.values(modules);
export const seedQuests=registerQuestPacks(seedQuestPacks);
