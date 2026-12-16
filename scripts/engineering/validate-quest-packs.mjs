#!/usr/bin/env node
import { auditWorld } from './lib/world-catalog.mjs';
import { StorylineSchedule } from '../../src/domain/quests/storyline/StorylineSchedule.js';
import { compileSceneReading } from '../../src/domain/quests/scenes/SceneReading.js';
import { loadQuestCatalog, readStorySupplements } from './lib/quest-catalog.mjs';
import { registerQuestPacks } from '../../src/content/quest_packs/index.js';
import { scanSourceForCopyAndIp } from './check-copy-and-ip.mjs';
import { composeLocalQuest, incidentCount, localSignals } from '../../src/domain/quests/seed/ProceduralQuestComposer.js';
import { seedRewardCatalog } from '../../src/domain/quests/seed/SeedRewards.js';
import { validateBlueprint, validateRewardCopy } from '../../src/domain/quests/seed/SeedQuestSchema.js';

const {sources,packs,refs}=await loadQuestCatalog();
// Only the ten frozen Q1 sources are allowed to retain voice v2 during remastering.
const legacy=/^seed_(freeport_harbor_pack02|dawncrest_court_pack03|whitebirch_grove_pack04|ironvein_forge_pack05|frostgate_watch_pack06|wilderness_luck_pack07|deepwell_surface_pack08|caravan_routes_pack09|artisan_guilds_pack10|followup_echoes_pack11)\.js$/;
const grandfathered=new Set();
for(const [file,pack] of sources) {
  if(legacy.test(file)) for(const q of pack.quests) grandfathered.add(q.id);
}
const composed=localSignals.flatMap(key=>Array.from({length:incidentCount(key)},(_,sequence)=>
  composeLocalQuest({worldSeed:'gate',sequence,context:{regionId:'wilderness',worldState:{[key]:10}}})));
if(new Set(composed.map(q=>q.title)).size!==composed.length) throw Error('Missing or repeated incident');
const quests=registerQuestPacks(packs,refs);
const {storylines,sceneReadings}=readStorySupplements();
new StorylineSchedule(storylines,quests);
if (sceneReadings.length) compileSceneReading(sceneReadings,quests);
for (const row of [...storylines,...sceneReadings]) {
  const issues=scanSourceForCopyAndIp(JSON.stringify(row,null,2),row.id??row.questId);
  if (issues.length) throw Error(JSON.stringify(issues));
}
console.log('Storylines',storylines.length,'scene readings',sceneReadings.length);
console.log('World',auditWorld({quests,assets:refs}));
for(const reward of seedRewardCatalog.listAll()) {
  validateRewardCopy(reward);
  const issues=scanSourceForCopyAndIp(reward.nameZh+'\n'+reward.flavorZh,reward.rewardId);
  if(issues.length) throw Error(JSON.stringify(issues));
}
const titles=new Set(),lines=new Set();
for(const q of [...quests,...composed]) {
  if(q.voiceVersion!==3 && !(grandfathered.has(q.id)&&q.voiceVersion===2))
    throw Error('New content must use voice v3: '+q.id);
  if(q.voiceVersion===3 && /[;\uFF1B]/u.test(JSON.stringify(q))) throw Error('Unexpected semicolon in '+q.id);
  if(titles.has(q.title)) throw Error('Duplicate title '+q.title);
  titles.add(q.title);
  for(const d of q.dialogues) {
    if(lines.has(d.text)) throw Error('Duplicate spoken line '+q.id+'.'+d.id);
    lines.add(d.text);
  }
  validateBlueprint(q,refs);
  const violations=scanSourceForCopyAndIp(JSON.stringify(q,null,2),q.id);
  if(violations.length) throw Error(JSON.stringify(violations));
}
console.log('PASS',packs.length,'packs,',quests.length,'authored,',composed.length,'composed,',seedRewardCatalog.listAll().length,'rewards, 0 violations');
