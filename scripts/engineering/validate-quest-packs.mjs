#!/usr/bin/env node
import { readdirSync } from 'node:fs';
import manifest from '../../src/content/packs/manifest.json' with {type:'json'};
import { registerQuestPacks } from '../../src/content/quest_packs/index.js';
import { scanSourceForCopyAndIp } from './check-copy-and-ip.mjs';
import { composeLocalQuest, incidentCount, localSignals } from '../../src/domain/quests/seed/ProceduralQuestComposer.js';
import { seedRewardCatalog } from '../../src/domain/quests/seed/SeedRewards.js';
import { validateBlueprint, validateRewardCopy } from '../../src/domain/quests/seed/SeedQuestSchema.js';

const dir=new URL('../../src/content/quest_packs/',import.meta.url);
const packs=[];
for(const file of readdirSync(dir).filter(name=>/^seed_.*\.js$/.test(name)).sort()) {
  packs.push((await import(new URL(file,dir))).default);
}
if(!packs.length) throw Error('Empty quest registry');
const composed=localSignals.flatMap(key=>Array.from({length:incidentCount(key)},(_,sequence)=>
  composeLocalQuest({worldSeed:'gate',sequence,context:{regionId:'wilderness',worldState:{[key]:10}}})));
if(new Set(composed.map(q=>q.title)).size!==composed.length) throw Error('Missing or repeated incident');
const quests=registerQuestPacks(packs);
const refs=new Map();
for(const p of manifest.packs) {
  const mod=await import(new URL('../../src/content/packs/'+p.modulePath,import.meta.url));
  for(const e of (mod.pack||mod.default).entries) refs.set(e.id,p.packId);
}
for(const reward of seedRewardCatalog.listAll()) {
  validateRewardCopy(reward);
  const issues=scanSourceForCopyAndIp(reward.nameZh+'\n'+reward.flavorZh,reward.rewardId);
  if(issues.length) throw Error(JSON.stringify(issues));
}
for(const q of [...quests,...composed]) {
  if(q.voiceVersion!==2) throw Error('New content must use voice v2: '+q.id);
  validateBlueprint(q,refs);
  const violations=scanSourceForCopyAndIp(JSON.stringify(q,null,2),q.id);
  if(violations.length) throw Error(JSON.stringify(violations));
}
console.log('PASS',packs.length,'packs,',quests.length,'authored,',composed.length,'composed,',seedRewardCatalog.listAll().length,'rewards, 0 violations');
